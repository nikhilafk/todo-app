import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Filter, Priority, Todo } from '../types'

const STORAGE_KEY = 'todo-app.todos'

function loadTodos(): Todo[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    // Basic shape guard so a corrupt entry can't crash the app.
    return parsed.filter(
      (t): t is Todo =>
        t && typeof t.id === 'string' && typeof t.title === 'string',
    )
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

  const addTodo = useCallback(
    (title: string, priority: Priority, dueDate: string | null) => {
      const trimmed = title.trim()
      if (!trimmed) return
      setTodos((prev) => [
        {
          id: createId(),
          title: trimmed,
          completed: false,
          priority,
          dueDate,
          createdAt: Date.now(),
        },
        ...prev,
      ])
    },
    [],
  )

  const updateTodo = useCallback((id: string, patch: Partial<Omit<Todo, 'id'>>) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }, [])

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    )
  }, [])

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const clearCompleted = useCallback(() => {
    setTodos((prev) => prev.filter((t) => !t.completed))
  }, [])

  // Reorder by moving one id to the position of another id.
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

  const counts = useMemo(() => {
    const total = todos.length
    const completed = todos.filter((t) => t.completed).length
    return { total, completed, remaining: total - completed }
  }, [todos])

  const filterTodos = useCallback(
    (filter: Filter) => {
      switch (filter) {
        case 'active':
          return todos.filter((t) => !t.completed)
        case 'completed':
          return todos.filter((t) => t.completed)
        default:
          return todos
      }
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
    counts,
    filterTodos,
  }
}
