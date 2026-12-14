import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'

const port = '4182'
const base = 'http://127.0.0.1:' + port
const server = spawn(process.execPath, ['.output/server/index.mjs'], {
  env: { ...process.env, NITRO_PORT: port, NITRO_HOST: '127.0.0.1', NUXT_PUBLIC_SITE_URL: base },
  stdio: 'ignore',
})
let browser
try {
  for (let attempt = 0; ; attempt++) {
    try { await fetch(base); break }
    catch (error) { if (attempt === 99) throw error; await delay(50) }
  }
  browser = await chromium.launch({ channel: process.env.WORKFLOW_BROWSER_CHANNEL || undefined })
  const paths = process.argv.slice(2)
  for (const path of paths.length ? paths : ['/']) {
    const samples = []
    const errors = []
    for (let run = 0; run < 5; run++) {
      const context = await browser.newContext()
      const page = await context.newPage()
      page.on('console', message => { if (/hydration|mismatch/i.test(message.text())) errors.push(message.text()) })
      page.on('pageerror', error => errors.push(error.message))
      const response = await page.goto(base + path, { waitUntil: 'networkidle' })
      const network = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0]
        const scripts = performance.getEntriesByType('resource').filter(entry => new URL(entry.name).pathname.endsWith('.js'))
        return { ttfb: nav.responseStart, load: nav.loadEventEnd, js: scripts.reduce((sum, entry) => sum + entry.encodedBodySize, 0) }
      })
      samples.push({ ...network, html: (await response.body()).length, status: response.status() })
      await context.close()
    }
    const median = key => samples.map(sample => sample[key]).sort((a,b) => a-b)[2]
    console.log(JSON.stringify({ path, status: median('status'), html: median('html'), js: median('js'), ttfbMs: Math.round(median('ttfb')), loadMs: Math.round(median('load')), hydrationErrors: [...new Set(errors)] }))
  }
} finally {
  await browser?.close()
  server.kill()
}
