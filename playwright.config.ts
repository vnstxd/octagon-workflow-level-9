import { defineConfig } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4180',
    channel: process.env.WORKFLOW_BROWSER_CHANNEL || undefined,
  },
  webServer: {
    command: 'node .output/server/index.mjs',
    url: 'http://127.0.0.1:4180',
    timeout: 60000,
    env: { NITRO_PORT: '4180', NITRO_HOST: '127.0.0.1', WORKFLOW_DATA_DIR: join(tmpdir(), 'workflow-test-' + randomUUID()), DATABASE_URL: '' },
  },
})
