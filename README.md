# Todo List: React + Vitest + Allure + GitHub Actions

Учебный пример простого Todo List на нативном React. В проекте есть 5 компонентных
тестов Vitest, 2 из которых **намеренно flaky**, а также готовая интеграция с
Allure Report 3 и GitHub Actions: отчёт собирается даже при упавших тестах,
загружается артефактом и публикуется на GitHub Pages.

## Стек

- React 19 и React DOM — только нативные API: `useState`, `useRef`, `act`, `createRoot`.
- Vite 7 + TypeScript.
- Vitest 4 + jsdom.
- `allure-vitest` и `allure-js-commons` — репортер и метаданные тестов.
- Allure Report 3 (`allure`) — генерация HTML-отчёта, Java не нужен.
- GitHub Actions — тесты, артефакт отчёта, GitHub Pages и сохранение истории.

Требуется Node.js `>= 22.18.0` (это требование Allure 3). В CI используется Node 24.

## Тесты

Все тесты находятся в [`src/App.test.tsx`](src/App.test.tsx):

| № | Тест | Что проверяет | Стабильность |
|---|------|---------------|--------------|
| 1 | `TodoInput добавляет задачу и очищает поле` | ввод, trim, вызов `onAdd`, очистку поля | стабильный |
| 2 | `TodoList показывает пустое состояние` | пустой список | стабильный |
| 3 | `TodoApp добавляет и удаляет задачу` | добавление и удаление задачи | стабильный |
| 4 | `TodoApp переключает статус задачи` | чекбокс и класс выполненной задачи | **flaky** |
| 5 | `TodoApp фильтрует выполненные задачи` | фильтр «Выполненные» | **flaky** |

### Как устроена нестабильность тестов

В [`src/test/flaky.ts`](src/test/flaky.ts) есть функция `simulateFlakyFailure`:
с вероятностью `FLAKY_FAILURE_RATE = 0.35` она роняет проверку через `expect`.
Это не «сломано навсегда»: примерно в 65% запусков тест проходит, а в 35% —
падает. Падение оформлено как ошибка ассерта, поэтому Allure помечает его как
`failed`, а не `broken`.

```ts
export const FLAKY_FAILURE_RATE = 0.35
```

Чтобы временно отключить нестабильность, поставьте `0`. Чтобы гарантированно
увидеть падение — `1`

Метаданные Allure (epic, feature, story, severity, теги `stable`/`flaky`)
добавляются в каждом тесте через [`src/test/allure.ts`](src/test/allure.ts).

## Локальный запуск

```bash
npm install
npm run dev
```

Тесты:

```bash
npm test
```

`npm test` предварительно очищает `allure-results`, затем запускает Vitest.

Сгенерировать и открыть отчёт:

```bash
npm run allure:generate
npm run allure:open
```

Отчёт появится в `allure-report/`. Запускайте тесты и генерацию несколько раз:
Allure накапливает историю в `history.jsonl` и начинает помечать нестабильные
тесты как flaky. При первом запуске истории ещё нет.

В режиме наблюдения:

```bash
npm run test:watch
```

## GitHub Actions

Workflow: [`.github/workflows/tests.yml`](.github/workflows/tests.yml).

Запускается:

- при push в `main`;
- на pull request;
- вручную через `workflow_dispatch`.

Что происходит в job `Vitest + Allure`:

1. `npm ci`, восстановление `history.jsonl` из кэша Actions.
2. `npm test` с `continue-on-error: true` — падение тестов не останавливает пайплайн.
3. `npm run allure:generate` — отчёт собирается даже при упавших тестах.
4. Сохранение обновлённой истории в кэш (для `main`).
5. Загрузка артефакта `allure-report` (сам отчёт и `allure-results`, хранение 14 дней).
6. Для `main` — загрузка Pages-артефакта.
7. Если тесты упали, job всё равно завершается с ошибкой — красный статус CI
   остаётся честным.

Job `Deploy Allure Report to GitHub Pages` выполняется для `main` даже после
падения тестов, чтобы отчёт с ошибками был доступен по ссылке.

### Как включить GitHub Pages

Если git-репозиторий ещё не создан:

```bash
git init -b main
git add .
git commit -m "Todo List: React + Vitest + Allure"
git remote add origin https://github.com/<username>/<repository>.git
git push -u origin main
```

Затем:

1. Откройте репозиторий на GitHub.
2. Перейдите в **Settings → Pages → Build and deployment**.
3. В поле **Source** выберите **GitHub Actions**.
4. Запустите workflow **Tests & Allure Report** вручную или сделайте push в `main`.

После первого успешного деплоя отчёт будет доступен по адресу:

```text
https://<username>.github.io/<repository>/
```

Ссылка также появляется в окружении `github-pages` и в summary job'а деплоя.
Для pull request'ов отчёт не публикуется на Pages, но остаётся доступен как
артефакт запуска.

### История и flaky-статусы

В [`allurerc.mjs`](allurerc.mjs) настроено:

- `historyPath: './history.jsonl'` — история между запусками;
- `flakyDetection.algorithm: 'retry-failure-rate'` — доля упавших попыток;
- `includePassedTests: true` — flaky-метка сохраняется и у прошедшего теста;
- категория `Flaky tests` — отдельная группа в отчёте.

В CI история переносится через кэш `actions/cache`: на `main` она сохраняется
после каждого запуска. История накапливается от запуска к запуску в ветке `main`
(push или ручной запуск). Если кэш GitHub Actions будет очищен, история начнётся
заново — это особенность кэша, а не git-репозитория.

Чтобы flaky-статусы стали заметны, нужно несколько запусков с разными исходами.
Первый полностью зелёный запуск не даёт оснований считать тест нестабильным.

### Просмотр артефакта

1. Откройте нужный запуск в **Actions**.
2. Скачайте артефакт `allure-report` в разделе **Artifacts**.
3. Распакуйте и откройте отчёт локально:

```bash
npx allure open ./allure-report
```

## Структура проекта

```text
.github/workflows/tests.yml   CI: Vitest → Allure → artifact → GitHub Pages
allurerc.mjs                  настройки Allure 3: история, flaky-detection, язык
vite.config.ts                React-плагин и конфигурация Vitest
src/
  App.tsx                     состояние Todo List и фильтрация
  components/
    TodoInput.tsx             форма добавления задачи
    TodoFilters.tsx           переключатель «Все / Активные / Выполненные»
    TodoList.tsx              список и пустое состояние
    TodoItem.tsx              чекбокс и удаление одной задачи
  test/
    setup.ts                  настройка React act и очистка после тестов
    react.tsx                 нативные хелперы render/click/input
    flaky.ts                  намеренно нестабильный шаг
    allure.ts                 метки Allure для тестов
  App.test.tsx                5 компонентных тестов
```

## Полезные ссылки

- [Allure Report для Vitest](https://allurereport.org/docs/vitest/)
- [Конфигурация Allure Report для Vitest](https://allurereport.org/docs/vitest-configuration/)
- [Публикация отчётов на GitHub Pages](https://allurereport.org/docs/guides/github-pages/)
- [Документация GitHub Pages с кастомными workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
