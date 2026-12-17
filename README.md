# Демо проект работы с Allure для тестовых отчетов для Frontend приложения (TodoList)

## Требования

Node.js `>= 22.18.0`.

## Установка

```bash
npm install
```

## Запуск

```bash
npm run dev
```

Vite покажет адрес локального сайта в терминале (обычно `http://localhost:5173`).

## Настройка GitHub

1. Создайте репозиторий на GitHub и отправьте проект в ветку `main`.
2. Откройте **Settings → Actions → General** и разрешите выполнение Actions.
3. Откройте **Settings → Pages → Build and deployment** и выберите **Source → GitHub Actions**.
4. Запустите workflow **Tests & Allure Report**: сделайте push в `main` или нажмите **Run workflow**.
5. После успешного job **Deploy Allure Report to GitHub Pages** отчёт будет доступен по адресу:

```text
https://<username>.github.io/<repository>/
```

Отчёт публикуется из ветки `main`

Текущий пример отчёта: [https://pavel-tyan.github.io/Flaky/](https://pavel-tyan.github.io/Flaky/)

## Тесты

```bash
npm test
```

Некоторые тесты намеренно нестабильны, поэтому команда может завершиться с ошибкой — это ожидаемо.

## Отчёт для ИИ

```bash
npm test
npx allure agent inspect ./allure-results --output ./ai-report --report off
```

После этого передайте ИИ файл `ai-report/index.md`. Если нужны подробности по упавшим тестам, добавьте файлы из `ai-report/tests/`.

Если папка `ai-report` уже существует, удалите её перед повторным запуском.
