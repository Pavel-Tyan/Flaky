import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'

type MountedView = {
  root: Root
  container: HTMLDivElement
}

const mountedViews: MountedView[] = []

export async function render(ui: ReactNode) {
  const container = document.createElement('div')
  document.body.append(container)

  const root = createRoot(container)
  mountedViews.push({ root, container })

  await act(async () => {
    root.render(ui)
  })

  return { container }
}

export async function cleanup() {
  const views = mountedViews.splice(0)

  for (const { root, container } of views) {
    await act(async () => {
      root.unmount()
    })
    container.remove()
  }
}

export async function setInputValue(
  input: HTMLInputElement,
  value: string,
) {
  const valueSetter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set

  if (!valueSetter) {
    throw new Error('Не удалось получить setter для HTMLInputElement.value')
  }

  await act(async () => {
    valueSetter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

export async function submitForm(form: HTMLFormElement) {
  await act(async () => {
    form.requestSubmit()
  })
}

export async function click(element: HTMLElement) {
  await act(async () => {
    element.click()
  })
}

export function getButtonByText(container: ParentNode, text: string) {
  const button = Array.from(container.querySelectorAll('button')).find(
    (candidate) => candidate.textContent?.trim() === text,
  )

  if (!button) {
    throw new Error(`Кнопка «${text}» не найдена`)
  }

  return button
}

export function getButtonByLabel(container: ParentNode, label: string) {
  const button = Array.from(container.querySelectorAll('button')).find(
    (candidate) => candidate.getAttribute('aria-label') === label,
  )

  if (!button) {
    throw new Error(`Кнопка с aria-label «${label}» не найдена`)
  }

  return button
}
