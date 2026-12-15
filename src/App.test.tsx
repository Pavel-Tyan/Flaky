import { describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import { TodoInput } from './components/TodoInput.tsx'
import { TodoList } from './components/TodoList.tsx'
import { annotate } from './test/allure.ts'
import { simulateFlakyFailure } from './test/flaky.ts'
import {
  click,
  getButtonByLabel,
  getButtonByText,
  render,
  setInputValue,
  submitForm,
} from './test/react.tsx'

const FLAKY_TOGGLE_TEST = 'TodoApp переключает статус задачи'
const FLAKY_FILTER_TEST = 'TodoApp фильтрует выполненные задачи'

async function addTodo(container: HTMLElement, text: string) {
  const input = container.querySelector<HTMLInputElement>('#todo-input')
  const form = input?.form

  if (!input || !form) {
    throw new Error('Поле ввода новой задачи не найдено')
  }

  await setInputValue(input, text)
  await submitForm(form)
}

function getTodoTexts(container: HTMLElement) {
  return Array.from(container.querySelectorAll('.todo-text')).map((element) =>
    element.textContent?.trim(),
  )
}

describe('Todo List', () => {
  it('TodoInput добавляет задачу и очищает поле', async () => {
    await annotate({
      feature: 'TodoInput',
      story: 'Ввод новой задачи',
      severity: 'critical',
    })

    const onAdd = vi.fn()
    const { container } = await render(<TodoInput onAdd={onAdd} />)
    const input = container.querySelector<HTMLInputElement>('#todo-input')
    const form = input?.form

    if (!input || !form) {
      throw new Error('Форма ввода новой задачи не найдена')
    }

    await setInputValue(input, '  Купить молоко  ')
    await submitForm(form)

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith('Купить молоко')
    expect(input.value).toBe('')
  })

  it('TodoList показывает пустое состояние', async () => {
    await annotate({
      feature: 'TodoList',
      story: 'Пустой список',
      severity: 'normal',
    })

    const { container } = await render(
      <TodoList todos={[]} onToggle={vi.fn()} onDelete={vi.fn()} />,
    )

    expect(container.querySelector('.todo-list')).toBeNull()
    expect(container.textContent).toContain(
      'Задач пока нет — добавьте первую.',
    )
  })

  it('TodoApp добавляет и удаляет задачу', async () => {
    await annotate({
      feature: 'TodoApp',
      story: 'Добавление и удаление задачи',
      severity: 'critical',
      smoke: true,
    })

    const { container } = await render(<App />)
    expect(getTodoTexts(container)).toEqual([])

    await addTodo(container, 'Купить молоко')
    expect(getTodoTexts(container)).toEqual(['Купить молоко'])

    await click(
      getButtonByLabel(container, 'Удалить задачу «Купить молоко»'),
    )
    expect(getTodoTexts(container)).toEqual([])
    expect(container.textContent).toContain(
      'Задач пока нет — добавьте первую.',
    )
  })

  it(`${FLAKY_TOGGLE_TEST} (намеренно flaky)`, async () => {
    await annotate({
      feature: 'TodoApp',
      story: 'Переключение статуса задачи',
      severity: 'critical',
      flaky: true,
      quarantine: true,
    })

    const { container } = await render(<App />)
    await addTodo(container, 'Сделать зарядку')

    const item = container.querySelector<HTMLLIElement>('.todo-item')
    const checkbox = item?.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )

    if (!item || !checkbox) {
      throw new Error('Задача для переключения статуса не найдена')
    }

    expect(checkbox.checked).toBe(false)

    await click(checkbox)
    simulateFlakyFailure(FLAKY_TOGGLE_TEST)

    expect(checkbox.checked).toBe(true)
    expect(item.classList.contains('is-completed')).toBe(true)
  })

  it(`${FLAKY_FILTER_TEST} (намеренно flaky)`, async () => {
    await annotate({
      feature: 'TodoApp',
      story: 'Фильтрация выполненных задач',
      severity: 'normal',
      flaky: true,
    })

    const { container } = await render(<App />)
    await addTodo(container, 'Купить молоко')
    await addTodo(container, 'Позвонить маме')

    const checkboxes = container.querySelectorAll<HTMLInputElement>(
      '.todo-item input[type="checkbox"]',
    )
    expect(checkboxes).toHaveLength(2)

    await click(checkboxes[0])
    await click(getButtonByText(container, 'Выполненные'))
    simulateFlakyFailure(FLAKY_FILTER_TEST)

    expect(getTodoTexts(container)).toEqual(['Купить молоко'])
    expect(container.querySelectorAll('.todo-item')).toHaveLength(1)
  })
})
