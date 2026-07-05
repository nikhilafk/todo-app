import { Trash2 } from 'lucide-react'
import type { Filter } from '../types'

interface FiltersProps {
  filter: Filter
  onChange: (filter: Filter) => void
  remaining: number
  total: number
  completedCount: number
  onClearCompleted: () => void
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
]

export function Filters({
  filter,
  onChange,
  remaining,
  total,
  completedCount,
  onClearCompleted,
}: FiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        <span className="text-slate-900 dark:text-white">{remaining}</span> of{' '}
        <span className="text-slate-900 dark:text-white">{total}</span> remaining
      </p>

      <div className="flex items-center gap-2">
        <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => onChange(f.value)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f.value
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClearCompleted}
          disabled={completedCount === 0}
          title="Clear completed"
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-500 transition-all hover:text-rose-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-rose-400"
        >
          <Trash2 className="h-4 w-4" />
          <span className="hidden sm:inline">Clear done</span>
        </button>
      </div>
    </div>
  )
}
