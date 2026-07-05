import { useState } from 'react'
import { Calendar, Flag, Plus } from 'lucide-react'
import type { Priority } from '../types'
import { PRIORITY_LABEL } from '../types'

interface AddTodoProps {
  onAdd: (title: string, priority: Priority, dueDate: string | null) => void
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high']

export function AddTodo({ onAdd }: AddTodoProps) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [dueDate, setDueDate] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onAdd(title, priority, dueDate || null)
    setTitle('')
    setPriority('medium')
    setDueDate('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="min-w-0 flex-1 bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/30 transition-all hover:bg-indigo-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add</span>
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 dark:border-slate-700/60">
        <label className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          <Flag className="h-4 w-4" />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="cursor-pointer rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:border-slate-600 dark:text-slate-200 dark:[&>option]:bg-slate-800"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          <Calendar className="h-4 w-4" />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="cursor-pointer rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:border-slate-600 dark:text-slate-200 dark:[color-scheme:dark]"
          />
        </label>
      </div>
    </form>
  )
}
