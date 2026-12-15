import { useState, type FormEvent } from 'react'

type TodoInputProps = {
  onAdd: (text: string) => void
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState('')
  const trimmedText = text.trim()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!trimmedText) {
      return
    }

    onAdd(trimmedText)
    setText('')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="todo-input">
        Новая задача
      </label>
      <input
        id="todo-input"
        className="todo-input"
        name="todo"
        type="text"
        value={text}
        placeholder="Что нужно сделать?"
        autoComplete="off"
        onChange={(event) => setText(event.target.value)}
      />
      <button className="add-button" type="submit" disabled={!trimmedText}>
        Добавить
      </button>
    </form>
  )
}
