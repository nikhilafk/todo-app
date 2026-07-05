import { ClipboardList } from 'lucide-react'
import type { Todo } from '../types'
import { TodoItem } from './TodoItem'

interface TodoListProps {
  todos: Todo[]
  emptyMessage: string
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Omit<Todo, 'id'>>) => void
  onReorder: (draggedId: string, targetId: string) => void
}

export function TodoList({
  todos,
  emptyMessage,
  onToggle,
  onDelete,
  onUpdate,
  onReorder,
}: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white/50 py-16 text-center dark:border-slate-700 dark:bg-slate-800/30">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500">
          <ClipboardList className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {emptyMessage}
        </p>
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onUpdate={onUpdate}
          onReorder={onReorder}
        />
      ))}
    </ul>
  )
}
