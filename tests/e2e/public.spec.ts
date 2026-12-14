import { expect, test } from '@playwright/test'

const pages = [
  ['/', 'Заявки команды'],
  ['/faq', 'Частые вопросы'],
  ['/help', 'Центр помощи'],
  ['/articles/first-request', 'Как создать заявку'],
  ['/articles/request-status', 'Как следить за статусом заявки'],
] as const

test('public HTML contains page content and unique SEO metadata without initial JavaScript', async ({ request }) => {
  const titles = new Set()
  const descriptions = new Set()
  for (const [path, title] of pages) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html).toMatch(new RegExp('<h1[^>]*>' + title))
    expect(html).toContain('property="og:title"')
    expect(html).toContain('rel="canonical" href="http://127.0.0.1:4180' + path + '"')
    expect(html).not.toMatch(/<script[^>]+(?:src=|type="module")/)
    titles.add(html.match(/<title>(.*?)<\/title>/)?.[1])
    descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)?.[1])
  }
  expect(titles.size).toBe(pages.length)
  expect(descriptions.size).toBe(pages.length)
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.headers()['content-type']).toContain('application/xml')
  const xml = await sitemap.text()
  for (const [path] of pages) expect(xml).toContain('/' === path ? ':4180/</loc>' : path + '</loc>')
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Disallow: /requests')
  expect(robots).toContain('/sitemap.xml')
  expect((await request.get('/articles/missing')).status()).toBe(404)
  expect((await request.get('/missing-page')).status()).toBe(404)
})

test('links and FAQ disclosure work with JavaScript disabled', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  try {
    await page.goto('http://127.0.0.1:4180/')
    await page.getByRole('link', { name: 'FAQ' }).click()
    await page.getByText('Кто видит мою заявку?', { exact: true }).click()
    await expect(page.getByText('Вы, команда обработки и назначенный исполнитель.')).toBeVisible()
    await page.getByRole('link', { name: 'Все инструкции' }).click()
    await page.getByRole('link', { name: 'Как создать заявку' }).click()
    await expect(page.getByRole('heading', { name: 'Как создать заявку' })).toBeVisible()
  } finally { await page.context().close() }
})
