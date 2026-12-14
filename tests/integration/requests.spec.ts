import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'

test('parallel comment retries create one record and logout revokes the session', async ({ request }) => {
  const loggedIn = await request.post('/api/auth/login', { data: { email: 'client@example.test', password: 'Workflow-local-2026' } })
  expect(loggedIn.ok()).toBeTruthy()
  const original = loggedIn.headers()['set-cookie']!.split(';')[0]!
  expect((await request.get('/api/requests/102')).status()).toBe(404)
  const data = { body: 'Retry ' + randomUUID(), requestId: 101, submissionKey: randomUUID() }
  const responses = await Promise.all([
    request.post('/api/comments', { data }),
    request.post('/api/comments', { data }),
  ])
  expect(responses.map(response => response.status())).toEqual([201, 201])
  const item = await (await request.get('/api/requests/101')).json()
  expect(item.comments.filter((value: string) => value === data.body)).toHaveLength(1)
  expect((await request.post('/api/auth/logout')).status()).toBe(204)
  expect((await request.get('/api/requests/101', { headers: { Cookie: original } })).status()).toBe(401)
})
