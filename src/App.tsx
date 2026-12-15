import { useRef, useState } from 'react'
import './App.css'
import { TodoFilters } from './components/TodoFilters.tsx'
import { TodoInput } from './components/TodoInput.tsx'
import { TodoList } from './components/TodoList.tsx'
import type { Todo, TodoFilter } from './types.ts'

const EMPTY_MESSAGES: Record<TodoFilter, string> = {
  all: 'Задач пока нет — добавьте первую.',
  active: 'Нет активных задач.',
  completed: 'Нет выполненных задач.',
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [filter, setFilter] = useState<TodoFilter>('all')
  const nextId = useRef(0)

  const addTodo = (text: string) => {
    nextId.current += 1
    const id = nextId.current

    setTodos((current) => [...current, { id, text, completed: false }])
  }

  const toggleTodo = (id: number) => {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  const deleteTodo = (id: number) => {
    setTodos((current) => current.filter((todo) => todo.id !== id))
  }

  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') {
      return !todo.completed
    }

    if (filter === 'completed') {
      return todo.completed
    }

    return true
  })

  const activeCount = todos.filter((todo) => !todo.completed).length

  return (
    <main className="page">
      <section className="todo-card" aria-labelledby="todo-title">
        <header className="todo-header">
          <h1 id="todo-title">Todo List</h1>
        </header>

        <TodoInput onAdd={addTodo} />
        <TodoFilters value={filter} onChange={setFilter} />
        <TodoList
          todos={visibleTodos}
          emptyText={EMPTY_MESSAGES[filter]}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
        />

        <footer className="todo-footer">
          <span>Осталось выполнить: {activeCount}</span>
          <span>Всего задач: {todos.length}</span>
        </footer>
      </section>
    </main>
  )
}

export default App
