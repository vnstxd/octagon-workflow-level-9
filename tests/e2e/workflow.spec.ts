import { expect, test, type Page } from '@playwright/test'

async function login(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Почта').fill('operator@example.test')
  await page.getByLabel('Пароль').fill('Workflow-local-2026')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
}

test('operator creates, assigns, advances and comments on a request, then signs out', async ({ page }) => {
  await login(page)
  await page.getByRole('link', { name: 'Заявки', exact: true }).click()
  await page.getByRole('link', { name: 'Создать заявку' }).click()
  const title = 'Практика E2E'
  await page.getByLabel('Название').fill(title)
  await page.getByLabel('Описание').fill('Проверка рабочего процесса')
  await page.getByRole('button', { name: 'Создать заявку' }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  const detail = page.url()
  const assigned = page.waitForResponse(response => response.request().method() === 'PATCH')
  await page.getByLabel('Исполнитель').selectOption({ label: 'Мария Петрова' })
  expect((await assigned).status()).toBe(200)
  const conflict = page.waitForResponse(response => response.request().method() === 'PATCH')
  await page.getByLabel('Статус').selectOption('Завершена')
  expect((await conflict).status()).toBe(409)
  await expect(page.getByRole('alert')).toContainText('Загружены актуальные данные.')
  await expect(page.getByLabel('Статус')).toHaveValue('Новая')
  const advanced = page.waitForResponse(response => response.request().method() === 'PATCH')
  await page.getByLabel('Статус').selectOption('В работе')
  expect((await advanced).status()).toBe(200)
  await page.getByRole('button', { name: 'Добавить комментарий' }).click()
  await page.getByLabel('Текст').fill('Один комментарий')
  await page.getByRole('button', { name: 'Добавить', exact: true }).click()
  await expect(page.getByText('Один комментарий', { exact: true })).toHaveCount(1)
  await page.reload()
  await expect(page.getByLabel('Исполнитель')).toHaveValue('Мария Петрова')
  await expect(page.getByLabel('Статус')).toHaveValue('В работе')
  await expect(page.getByText('Один комментарий', { exact: true })).toHaveCount(1)
  await page.getByRole('link', { name: 'Профиль' }).click()
  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.goto(detail)
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('heading', { name: title })).toHaveCount(0)
})

test('the latest search wins when the earlier response is delayed', async ({ page }) => {
  await login(page)
  await page.getByRole('link', { name: 'Заявки', exact: true }).click()
  const search = page.getByRole('searchbox', { name: 'Поиск' })
  await expect(page.getByRole('heading', { name: 'Заявки' })).toBeVisible()
  let release!: () => void
  const deferred = new Promise<void>(resolve => { release = resolve })
  let firstFinished!: () => void
  const finished = new Promise<void>(resolve => { firstFinished = resolve })
  await page.route(/\/api\/requests\?.*[?&]?q=101(?:&|$)/, async route => {
    await deferred
    try { await route.continue() } catch { /* The stale request may already be aborted. */ }
    finally { firstFinished() }
  })
  const first = page.waitForRequest(request => new URL(request.url()).searchParams.get('q') === '101' && new URL(request.url()).pathname === '/api/requests')
  await search.fill('101')
  await first
  try {
    await search.fill('112')
    await expect(page.getByText('Проверка прав доступа', { exact: true })).toBeVisible()
  } finally { release() }
  await finished
  await expect(page.getByText('Проверка прав доступа', { exact: true })).toBeVisible()
  await expect(page.getByText('Доступ к аналитике', { exact: true })).toHaveCount(0)
  await page.reload()
  await expect(search).toHaveValue('112')
  await expect(page.getByText('Проверка прав доступа', { exact: true })).toBeVisible()
})

test('temporary API failure exposes retry and expired session returns to login', async ({ page }) => {
  await login(page)
  await page.route('**/api/requests*', route => {
    const path = new URL(route.request().url()).pathname
    return path === '/api/requests' ? route.fulfill({ status: 500, json: { statusCode: 500 } }) : route.continue()
  }, { times: 1 })
  await page.getByRole('link', { name: 'Заявки', exact: true }).click()
  await expect(page.getByText('Сервер временно недоступен.')).toBeVisible()
  await page.getByRole('button', { name: 'Повторить' }).click()
  await expect(page.getByText('Сервер временно недоступен.')).toHaveCount(0)
  await page.context().clearCookies()
  await page.getByRole('searchbox').fill('101')
  await expect(page).toHaveURL(/\/login$/)
})

