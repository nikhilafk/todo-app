import { useState } from 'react'
import { AddTodo } from './components/AddTodo'
import { Filters } from './components/Filters'
import { Header } from './components/Header'
import { TodoList } from './components/TodoList'
import { useTheme } from './hooks/useTheme'
import { useTodos } from './hooks/useTodos'
import type { Filter } from './types'

const EMPTY_MESSAGES: Record<Filter, string> = {
  all: 'No tasks yet. Add one above to get started.',
  active: 'Nothing active. Enjoy the calm!',
  completed: 'No completed tasks yet.',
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
    counts,
    filterTodos,
  } = useTodos()

  const [filter, setFilter] = useState<Filter>('all')
  const visible = filterTodos(filter)

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 transition-colors dark:from-slate-950 dark:to-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 px-4 py-8 sm:py-12">
        <Header theme={theme} onToggleTheme={toggleTheme} />

        <AddTodo onAdd={addTodo} />

        <Filters
          filter={filter}
          onChange={setFilter}
          remaining={counts.remaining}
          total={counts.total}
          completedCount={counts.completed}
          onClearCompleted={clearCompleted}
        />

        <TodoList
          todos={visible}
          emptyMessage={EMPTY_MESSAGES[filter]}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onUpdate={updateTodo}
          onReorder={reorderTodos}
        />

        <footer className="mt-auto pt-4 text-center text-xs text-slate-400 dark:text-slate-600">
          Drag tasks to reorder · Data saved to your browser
        </footer>
      </div>
    </div>
  )
}
