import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Filter, Priority, Todo } from '../types'
import { todayStr, toDateStr } from '../utils/date'

const STORAGE_KEY = 'todo-app.todos'

interface LegacyTodo {
  id?: unknown
  title?: unknown
  completed?: unknown
  priority?: unknown
  date?: unknown
  dueDate?: unknown
  carriedOver?: unknown
  createdAt?: unknown
}

// Normalise stored records (including the older { dueDate } shape) into
// the current date-based Todo shape.
function normalize(raw: LegacyTodo): Todo | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.title !== 'string') {
    return null
  }
  const createdAt =
    typeof raw.createdAt === 'number' ? raw.createdAt : Date.now()
  const date =
    typeof raw.date === 'string' && raw.date
      ? raw.date
      : typeof raw.dueDate === 'string' && raw.dueDate
        ? raw.dueDate
        : toDateStr(new Date(createdAt))
  return {
    id: raw.id,
    title: raw.title,
    completed: raw.completed === true,
    priority: (['low', 'medium', 'high'].includes(raw.priority as string)
      ? raw.priority
      : 'medium') as Priority,
    date,
    carriedOver: raw.carriedOver === true,
    createdAt,
  }
}

// Roll any unfinished task dated before today forward to today and flag it
// as carried over. Returns the same array reference if nothing changed.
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
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  // Re-run rollover when the tab regains focus (e.g. across midnight).
  useEffect(() => {
    const onFocus = () => setTodos((prev) => applyRollover(prev))
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [])

  const addTodo = useCallback(
    (title: string, priority: Priority, date: string) => {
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
    },
    [],
  )

  const updateTodo = useCallback(
    (id: string, patch: Partial<Omit<Todo, 'id'>>) => {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      )
    },
    [],
  )

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    )
  }, [])

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Clear completed tasks for a specific day.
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

  // Map of date -> { total, remaining } used for calendar indicators.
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
  }
}
