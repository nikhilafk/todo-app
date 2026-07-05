import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Filter, Priority, Todo } from '../types'
import { todayStr, toDateStr } from '../utils/date'
import { supabase } from '../lib/supabase'
import type { TodoRow } from '../lib/supabase'

const STORAGE_KEY = 'todo-app.todos'
const SYNC_KEY = 'todo-app.sync-code'

export type SyncStatus = 'off' | 'connecting' | 'syncing' | 'synced' | 'error'

interface LegacyTodo {
  id?: unknown; title?: unknown; completed?: unknown; priority?: unknown
  date?: unknown; dueDate?: unknown; carriedOver?: unknown; createdAt?: unknown
}

function normalizePriority(p: unknown): Priority {
  return (['low', 'medium', 'high'].includes(p as string) ? p : 'medium') as Priority
}

function normalize(raw: LegacyTodo): Todo | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.title !== 'string') return null
  const createdAt = typeof raw.createdAt === 'number' ? raw.createdAt : Date.now()
  const date =
    typeof raw.date === 'string' && raw.date ? raw.date
      : typeof raw.dueDate === 'string' && raw.dueDate ? raw.dueDate
        : toDateStr(new Date(createdAt))
  return {
    id: raw.id,
    title: raw.title,
    completed: raw.completed === true,
    priority: normalizePriority(raw.priority),
    date,
    carriedOver: raw.carriedOver === true,
    createdAt,
  }
}

function applyRollover(todos: Todo[]): Todo[] {
  const today = todayStr()
  let changed = false
  const next = todos.map((t) => {
    if (!t.completed && t.date < today) {
      changed = true
      return { ...t, date: today, carriedOver: true }
    }
    return t
  })
  return changed ? next : todos
}

function loadTodos(): Todo[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const cleaned = parsed
      .map((t) => normalize(t as LegacyTodo))
      .filter((t): t is Todo => t !== null)
    return applyRollover(cleaned)
  } catch {
    return []
  }
}

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function todoToRow(t: Todo, code: string, position: number): TodoRow {
  return {
    id: t.id,
    sync_code: code,
    title: t.title,
    completed: t.completed,
    priority: t.priority,
    date: t.date,
    carried_over: t.carriedOver,
    created_at: t.createdAt,
    position,
  }
}

function rowToTodo(r: TodoRow): Todo {
  return {
    id: r.id,
    title: r.title,
    completed: r.completed,
    priority: normalizePriority(r.priority),
    date: r.date,
    carriedOver: r.carried_over,
    createdAt: Number(r.created_at),
  }
}

// Combine server + local records by id (server wins on conflict), keeping
// server order first and appending any local-only items.
function mergeById(remote: Todo[], local: Todo[]): Todo[] {
  const map = new Map<string, Todo>()
  for (const t of local) map.set(t.id, t)
  for (const t of remote) map.set(t.id, t)
  const result: Todo[] = []
  const seen = new Set<string>()
  for (const t of remote) {
    result.push(map.get(t.id) ?? t)
    seen.add(t.id)
  }
  for (const t of local) {
    if (!seen.has(t.id)) result.push(map.get(t.id) ?? t)
  }
  return result
}

async function pullFromServer(code: string): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('sync_code', code)
    .order('position', { ascending: true })
  if (error) throw error
  return ((data as TodoRow[] | null) ?? []).map(rowToTodo)
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [syncCode, setSyncCodeState] = useState<string | null>(() =>
    typeof window === 'undefined' ? null : window.localStorage.getItem(SYNC_KEY),
  )
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(syncCode ? 'connecting' : 'off')

  // Guards against echoing a server-sourced update back to the server.
  const applyingRemote = useRef(false)
  const todosRef = useRef(todos)
  todosRef.current = todos

  // Local cache — always kept up to date so the app is instant and offline-safe.
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const pushToServer = useCallback(async (list: Todo[], code: string) => {
    try {
      setSyncStatus('syncing')
      const rows = list.map((t, i) => todoToRow(t, code, i))
      if (rows.length) {
        const { error } = await supabase.from('todos').upsert(rows)
        if (error) throw error
      }
      // Remove server rows that no longer exist locally.
      const { data: existing, error: selErr } = await supabase
        .from('todos')
        .select('id')
        .eq('sync_code', code)
      if (selErr) throw selErr
      const localIds = new Set(list.map((t) => t.id))
      const toDelete = ((existing as { id: string }[] | null) ?? [])
        .map((r) => r.id)
        .filter((id) => !localIds.has(id))
      if (toDelete.length) {
        const { error } = await supabase.from('todos').delete().in('id', toDelete)
        if (error) throw error
      }
      setSyncStatus('synced')
    } catch {
      setSyncStatus('error')
    }
  }, [])

  // Push local changes up (debounced), skipping server-sourced updates.
  useEffect(() => {
    if (!syncCode) return
    if (applyingRemote.current) {
      applyingRemote.current = false
      return
    }
    const handle = setTimeout(() => {
      void pushToServer(todos, syncCode)
    }, 700)
    return () => clearTimeout(handle)
  }, [todos, syncCode, pushToServer])

  // Initial pull + realtime subscription + refetch on focus for a sync code.
  useEffect(() => {
    if (!syncCode) {
      setSyncStatus('off')
      return
    }
    let active = true
    setSyncStatus('connecting')

    void (async () => {
      try {
        const remote = await pullFromServer(syncCode)
        if (!active) return
        const merged = mergeById(remote, todosRef.current)
        applyingRemote.current = true
        setTodos(applyRollover(merged))
        await pushToServer(merged, syncCode)
        if (active) setSyncStatus('synced')
      } catch {
        if (active) setSyncStatus('error')
      }
    })()

    const channel = supabase
      .channel(`todos:${syncCode}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'todos', filter: `sync_code=eq.${syncCode}` },
        async () => {
          try {
            const remote = await pullFromServer(syncCode)
            if (!active) return
            applyingRemote.current = true
            setTodos(applyRollover(remote))
          } catch {
            /* ignore transient realtime errors */
          }
        },
      )
      .subscribe()

    const onFocus = async () => {
      try {
        const remote = await pullFromServer(syncCode)
        if (!active) return
        applyingRemote.current = true
        setTodos(applyRollover(remote))
      } catch {
        /* offline — keep local copy */
      }
    }
    window.addEventListener('focus', onFocus)

    return () => {
      active = false
      supabase.removeChannel(channel)
      window.removeEventListener('focus', onFocus)
    }
  }, [syncCode, pushToServer])

  const connectSync = useCallback((code: string) => {
    const c = code.trim()
    if (!c) return
    window.localStorage.setItem(SYNC_KEY, c)
    setSyncCodeState(c)
  }, [])

  const disconnectSync = useCallback(() => {
    window.localStorage.removeItem(SYNC_KEY)
    setSyncCodeState(null)
    setSyncStatus('off')
  }, [])

  const addTodo = useCallback((title: string, priority: Priority, date: string) => {
    const trimmed = title.trim()
    if (!trimmed) return
    setTodos((prev) => [
      {
        id: createId(),
        title: trimmed,
        completed: false,
        priority,
        date,
        carriedOver: false,
        createdAt: Date.now(),
      },
      ...prev,
    ])
  }, [])

  const updateTodo = useCallback((id: string, patch: Partial<Omit<Todo, 'id'>>) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }, [])

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }, [])

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const clearCompleted = useCallback((date: string) => {
    setTodos((prev) => prev.filter((t) => !(t.completed && t.date === date)))
  }, [])

  const reorderTodos = useCallback((draggedId: string, targetId: string) => {
    setTodos((prev) => {
      if (draggedId === targetId) return prev
      const from = prev.findIndex((t) => t.id === draggedId)
      const to = prev.findIndex((t) => t.id === targetId)
      if (from === -1 || to === -1) return prev
      const next = [...prev]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
  }, [])

  const countsByDate = useMemo(() => {
    const map = new Map<string, { total: number; remaining: number }>()
    for (const t of todos) {
      const entry = map.get(t.date) ?? { total: 0, remaining: 0 }
      entry.total += 1
      if (!t.completed) entry.remaining += 1
      map.set(t.date, entry)
    }
    return map
  }, [todos])

  const todosForDate = useCallback(
    (date: string, filter: Filter) => {
      const forDay = todos.filter((t) => t.date === date)
      switch (filter) {
        case 'active':
          return forDay.filter((t) => !t.completed)
        case 'completed':
          return forDay.filter((t) => t.completed)
        default:
          return forDay
      }
    },
    [todos],
  )

  const countsForDate = useCallback(
    (date: string) => {
      const forDay = todos.filter((t) => t.date === date)
      const total = forDay.length
      const completed = forDay.filter((t) => t.completed).length
      return { total, completed, remaining: total - completed }
    },
    [todos],
  )

  return {
    todos,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    clearCompleted,
    reorderTodos,
    countsByDate,
    todosForDate,
    countsForDate,
    syncCode,
    syncStatus,
    connectSync,
    disconnectSync,
  }
}
