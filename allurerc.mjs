import { defineConfig } from 'allure'

export default defineConfig({
  name: 'Todo List — Vitest + Allure',
  output: './allure-report',
  // История хранится в JSONL-файле и дополняется при каждом `allure generate`.
  historyPath: './history.jsonl',
  historyLimit: 30,
  // Флаки определяются по доле упавших попыток в накопленной истории.
  flakyDetection: {
    algorithm: 'retry-failure-rate',
    retryFailureThreshold: 0.1,
    includePassedTests: true,
  },
  categories: [
    {
      name: 'Smoke tests',
      matchers: { labels: { tag: 'smoke' } },
      groupByMessage: false,
      expand: true,
    },
    {
      name: 'Quarantine',
      matchers: { labels: { tag: 'quarantine' } },
      groupByMessage: false,
      expand: true,
    },
    {
      name: 'Flaky tests',
      matchers: { flaky: true },
      groupBy: ['flaky'],
      expand: true,
    },
  ],
  plugins: {
    awesome: {
      options: {
        reportLanguage: 'ru',
      },
    },
  },
})
