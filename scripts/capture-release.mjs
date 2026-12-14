import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'

const base = 'http://127.0.0.1:4183'
const server = spawn(process.execPath,['.output/server/index.mjs'], {
  env: { ...process.env, NITRO_PORT:'4183',NITRO_HOST:'127.0.0.1', WORKFLOW_DATA_DIR:'../workflow-release-demo-db', DATABASE_URL:'' },
  stdio:'ignore',
})
let browser
try {
  for (let attempt=0;;attempt++) {
    try { await fetch(base); break }
    catch (error) { if (attempt===99) throw error; await delay(50) }
  }
  browser=await chromium.launch({channel:process.env.WORKFLOW_BROWSER_CHANNEL || undefined})
  const page=await browser.newPage({ viewport:{width:1280,height:800},deviceScaleFactor:1 })
  await page.goto(base)
  await page.getByRole('heading',{name:/Заявки команды/}).waitFor()
  await page.screenshot({path:'docs/screenshots/home.png'})
  await page.getByRole('link',{name:'Открыть WorkFlow'}).click()
  await page.getByLabel('Почта').fill('admin@example.test')
  await page.getByLabel('Пароль').fill('Workflow-local-2026')
  await page.getByRole('button',{name:'Войти'}).click()
  await page.getByRole('heading',{name:'Последние заявки'}).waitFor()
  await page.screenshot({path:'docs/screenshots/dashboard.png'})
  await page.getByRole('link',{name:'SLA и аналитика'}).click()
  await page.getByRole('heading',{name:'Сроки для новых заявок, часы'}).waitFor()
  await page.screenshot({path:'docs/screenshots/admin.png'})
} finally {
  await browser?.close()
  server.kill()
}
