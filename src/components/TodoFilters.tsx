import type { TodoFilter } from '../types.ts'

const FILTERS: Array<{ value: TodoFilter; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
]

type TodoFiltersProps = {
  value: TodoFilter
  onChange: (filter: TodoFilter) => void
}

export function TodoFilters({ value, onChange }: TodoFiltersProps) {
  return (
    <div className="todo-filters" role="group" aria-label="Фильтр задач">
      {FILTERS.map((filter) => {
        const isActive = filter.value === value

        return (
          <button
            key={filter.value}
            className={`filter-button${isActive ? ' is-active' : ''}`}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(filter.value)}
          >
            {filter.label}
          </button>
        )
      })}
    </div>
  )
}
