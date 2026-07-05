import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  WEEKDAYS,
  monthLabel,
  monthMatrix,
  parseDateStr,
  todayStr,
} from '../utils/date'

interface DateCount {
  total: number
  remaining: number
}

interface CalendarProps {
  selectedDate: string
  onSelect: (date: string) => void
  countsByDate: Map<string, DateCount>
}

export function Calendar({ selectedDate, onSelect, countsByDate }: CalendarProps) {
  const selected = parseDateStr(selectedDate)
  const [view, setView] = useState({
    year: selected.getFullYear(),
    month: selected.getMonth(),
  })

  const today = todayStr()
  const cells = monthMatrix(view.year, view.month)

  const changeMonth = (delta: number) => {
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  const goToday = () => {
    const now = new Date()
    setView({ year: now.getFullYear(), month: now.getMonth() })
    onSelect(today)
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          {monthLabel(view.year, view.month)}
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goToday}
            className="mr-1 rounded-lg px-2.5 py-1 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="py-1 text-center text-xs font-medium text-slate-400 dark:text-slate-500"
          >
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const isSelected = cell.date === selectedDate
          const isToday = cell.date === today
          const counts = countsByDate.get(cell.date)
          const hasRemaining = (counts?.remaining ?? 0) > 0
          const allDone = counts && counts.total > 0 && counts.remaining === 0

          return (
            <button
              key={cell.date}
              type="button"
              onClick={() => onSelect(cell.date)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition-all ${
                isSelected
                  ? 'bg-indigo-500 font-semibold text-white shadow-md shadow-indigo-500/30'
                  : cell.inMonth
                    ? 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700'
                    : 'text-slate-300 hover:bg-slate-50 dark:text-slate-600 dark:hover:bg-slate-700/50'
              } ${
                isToday && !isSelected
                  ? 'ring-1 ring-inset ring-indigo-400 dark:ring-indigo-500'
                  : ''
              }`}
            >
              <span>{cell.day}</span>
              {counts && counts.total > 0 && (
                <span
                  className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${
                    isSelected
                      ? 'bg-white'
                      : hasRemaining
                        ? 'bg-rose-500'
                        : allDone
                          ? 'bg-emerald-500'
                          : 'bg-indigo-400'
                  }`}
                  aria-hidden
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
