import type { Todo } from '../types.ts'
import { TodoItem } from './TodoItem.tsx'

type TodoListProps = {
  todos: Todo[]
  emptyText?: string
  onToggle: (id: number) => void
  onDelete: (id: number) => void
}

export function TodoList({
  todos,
  emptyText = 'Задач пока нет — добавьте первую.',
  onToggle,
  onDelete,
}: TodoListProps) {
  if (todos.length === 0) {
    return <p className="todo-empty">{emptyText}</p>
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
