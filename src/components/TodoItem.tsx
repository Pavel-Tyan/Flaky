import type { Todo } from '../types.ts'

type TodoItemProps = {
  todo: Todo
  onToggle: (id: number) => void
  onDelete: (id: number) => void
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className={`todo-item${todo.completed ? ' is-completed' : ''}`}>
      <label className="todo-check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span className="todo-text">{todo.text}</span>
      </label>
      <button
        className="delete-button"
        type="button"
        aria-label={`Удалить задачу «${todo.text}»`}
        title="Удалить"
        onClick={() => onDelete(todo.id)}
      >
        <span aria-hidden="true">×</span>
      </button>
    </li>
  )
}
