import { useEffect, useRef, useState } from 'react'
import {
  ArrowRightCircle,
  Calendar,
  Check,
  GripVertical,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import type { Priority, Todo } from '../types'
import {
  PRIORITY_ACCENT,
  PRIORITY_BADGE,
  PRIORITY_LABEL,
} from '../types'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<Omit<Todo, 'id'>>) => void
  onReorder: (draggedId: string, targetId: string) => void
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high']

export function TodoItem({
  todo,
  onToggle,
  onDelete,
  onUpdate,
  onReorder,
}: TodoItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)
  const [draftPriority, setDraftPriority] = useState<Priority>(todo.priority)
  const [draftDate, setDraftDate] = useState(todo.date)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const startEdit = () => {
    setDraft(todo.title)
    setDraftPriority(todo.priority)
    setDraftDate(todo.date)
    setEditing(true)
  }

  const saveEdit = () => {
    if (!draft.trim()) return
    const dateChanged = draftDate !== todo.date
    onUpdate(todo.id, {
      title: draft.trim(),
      priority: draftPriority,
      date: draftDate || todo.date,
      // A deliberate reschedule clears the carried-over flag.
      carriedOver: dateChanged ? false : todo.carriedOver,
    })
    setEditing(false)
  }

  const cancelEdit = () => setEditing(false)

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') saveEdit()
    if (e.key === 'Escape') cancelEdit()
  }

  const carried = todo.carriedOver && !todo.completed

  if (editing) {
    return (
      <li className="rounded-2xl border border-indigo-300 bg-white p-4 shadow-sm ring-2 ring-indigo-400/30 dark:border-indigo-500/50 dark:bg-slate-800">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKey}
          className="w-full bg-transparent text-slate-900 focus:outline-none dark:text-white"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            value={draftPriority}
            onChange={(e) => setDraftPriority(e.target.value as Priority)}
            className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-sm text-slate-700 focus:outline-none dark:border-slate-600 dark:text-slate-200 dark:[&>option]:bg-slate-800"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={draftDate}
            onChange={(e) => setDraftDate(e.target.value)}
            title="Move to another day"
            className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-sm text-slate-700 focus:outline-none dark:border-slate-600 dark:text-slate-200 dark:[color-scheme:dark]"
          />
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={saveEdit}
              className="flex items-center gap-1 rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-600"
            >
              <Check className="h-4 w-4" /> Save
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
          </div>
        </div>
      </li>
    )
  }

  return (
    <li
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', todo.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        const draggedId = e.dataTransfer.getData('text/plain')
        if (draggedId) onReorder(draggedId, todo.id)
      }}
      className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md dark:bg-slate-800 ${
        dragOver
          ? 'border-indigo-400 ring-2 ring-indigo-400/40'
          : carried
            ? 'border-rose-300 dark:border-rose-500/40'
            : 'border-slate-200 dark:border-slate-700'
      } ${todo.completed ? 'opacity-70' : ''}`}
    >
      <span
        className={`absolute inset-y-0 left-0 w-1 ${PRIORITY_ACCENT[todo.priority]}`}
        aria-hidden
      />

      <button
        type="button"
        className="hidden cursor-grab touch-none text-slate-300 transition-colors hover:text-slate-500 active:cursor-grabbing sm:block dark:text-slate-600 dark:hover:text-slate-400"
        aria-label="Drag to reorder"
        tabIndex={-1}
      >
        <GripVertical className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => onToggle(todo.id)}
        aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-all ${
          todo.completed
            ? 'border-indigo-500 bg-indigo-500 text-white'
            : 'border-slate-300 text-transparent hover:border-indigo-400 dark:border-slate-600'
        }`}
      >
        <Check className="h-4 w-4" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-medium transition-all ${
            todo.completed
              ? 'text-slate-400 line-through dark:text-slate-500'
              : 'text-slate-900 dark:text-white'
          }`}
          title={todo.title}
        >
          {todo.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${PRIORITY_BADGE[todo.priority]}`}
          >
            {PRIORITY_LABEL[todo.priority]}
          </span>
          {carried && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30">
              <ArrowRightCircle className="h-3 w-3" />
              Carried over
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-100 transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
        <button
          type="button"
          onClick={() => onUpdate(todo.id, { date: draftDateTomorrow(todo.date), carriedOver: false })}
          aria-label="Move to next day"
          title="Move to next day"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-700 dark:hover:text-indigo-400"
        >
          <Calendar className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={startEdit}
          aria-label="Edit todo"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-700 dark:hover:text-indigo-400"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(todo.id)}
          aria-label="Delete todo"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  )
}

// Small helper kept local so the item can offer a one-click "push to tomorrow".
function draftDateTomorrow(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const next = new Date(y, m - 1, d + 1)
  const yy = next.getFullYear()
  const mm = String(next.getMonth() + 1).padStart(2, '0')
  const dd = String(next.getDate()).padStart(2, '0')
  return `${yy}-${mm}-${dd}`
}
