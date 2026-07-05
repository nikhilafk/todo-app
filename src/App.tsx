import { useState } from 'react'
import { AddTodo } from './components/AddTodo'
import { Calendar } from './components/Calendar'
import { Filters } from './components/Filters'
import { Header } from './components/Header'
import { SyncBar } from './components/SyncBar'
import { TodoList } from './components/TodoList'
import { useTheme } from './hooks/useTheme'
import { useTodos } from './hooks/useTodos'
import type { Filter } from './types'
import { formatLong, isToday, todayStr } from './utils/date'

const EMPTY_MESSAGES: Record<Filter, string> = {
  all: 'No tasks for this day yet. Add one above.',
  active: 'Nothing active for this day.',
  completed: 'No completed tasks for this day.',
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const {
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
  } = useTodos()

  const [selectedDate, setSelectedDate] = useState<string>(todayStr())
  const [filter, setFilter] = useState<Filter>('all')

  const visible = todosForDate(selectedDate, filter)
  const counts = countsForDate(selectedDate)

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 transition-colors dark:from-slate-950 dark:to-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:py-12">
        <Header theme={theme} onToggleTheme={toggleTheme} />

        <SyncBar
          syncCode={syncCode}
          syncStatus={syncStatus}
          onConnect={connectSync}
          onDisconnect={disconnectSync}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Calendar */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            <Calendar
              selectedDate={selectedDate}
              onSelect={setSelectedDate}
              countsByDate={countsByDate}
            />
            <p className="mt-3 px-1 text-center text-xs text-slate-400 dark:text-slate-600">
              Red dots mark days with unfinished tasks · Unfinished tasks roll to
              today automatically
            </p>
          </div>

          {/* Selected day's tasks */}
          <div className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {formatLong(selectedDate)}
              </h2>
              {isToday(selectedDate) && (
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  Today
                </span>
              )}
            </div>

            <AddTodo selectedDate={selectedDate} onAdd={addTodo} />

            <Filters
              filter={filter}
              onChange={setFilter}
              remaining={counts.remaining}
              total={counts.total}
              completedCount={counts.completed}
              onClearCompleted={() => clearCompleted(selectedDate)}
            />

            <TodoList
              todos={visible}
              emptyMessage={EMPTY_MESSAGES[filter]}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
              onUpdate={updateTodo}
              onReorder={reorderTodos}
            />
          </div>
        </div>

        <footer className="mt-auto pt-4 text-center text-xs text-slate-400 dark:text-slate-600">
          Drag tasks to reorder · Data saved to your browser
        </footer>
      </div>
    </div>
  )
}
