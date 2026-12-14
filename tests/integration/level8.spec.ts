import { expect,test } from '@playwright/test'

test('admin configures SLA, operator escalates, and authorized users can access attachments', async ({ playwright, request }) => {
  const login = async (role: string) => {
    const context = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4180' })
    expect((await context.post('/api/auth/login', { data: {
      email: role + '@example.test', password: 'Workflow-local-2026',
    }})).ok()).toBeTruthy()
    return context
  }
  const admin = await login('admin')
  const operator = await login('operator')
  const client = await login('client')
  try {
    expect((await operator.get('/api/admin/sla')).status()).toBe(403)
    expect((await admin.put('/api/admin/sla', { data: { critical: 0, high: 8, normal: 24, low: 72 } })).status()).toBe(400)
    expect((await admin.put('/api/admin/sla', { data: { critical: 3, high: 8, normal: 24, low: 72 } })).status()).toBe(200)
    const created = await client.post('/api/requests', { data: { title: 'SLA test', description: 'Critical fixture', priority: 'Критический' } })
    expect(created.status()).toBe(201)
    const item = await created.json()
    expect(new Date(item.dueAt).getTime() - Date.now()).toBeGreaterThan(2.9 * 3600000)
    const path = '/api/requests/' + item.id
    expect((await operator.patch(path, { data: { field: 'status', value: 'Эскалация' } })).status()).toBe(400)
    const escalated = await operator.patch(path, { data: { field: 'status', value: 'Эскалация', reason: 'Deadline risk' } })
    expect((await escalated.json()).escalationReason).toBe('Deadline risk')
    expect(await (await client.get('/api/notifications')).json()).toEqual(expect.arrayContaining([expect.objectContaining({ requestId: item.id, kind: 'escalated' })]))
    const upload = (name: string, content: string) => client.post('/api/attachments?requestId=' + item.id, { multipart: {
      file: { name, mimeType: 'application/pdf', buffer: Buffer.from(content) },
    }})
    expect((await upload('wrong.pdf','not PDF')).status()).toBe(415)
    const attachment = await upload('proof.pdf','%PDF-1.7')
    expect(attachment.status()).toBe(201)
    expect((await upload('proof2.pdf','%PDF-1.7')).status()).toBe(201)
    expect((await upload('proof3.pdf','%PDF-1.7')).status()).toBe(201)
    expect((await upload('proof4.pdf','%PDF-1.7')).status()).toBe(409)
    const filePath = '/api/attachments/' + (await attachment.json()).id
    expect((await request.get(filePath)).status()).toBe(401)
    const download = await client.get(filePath)
    expect(download.headers()['content-disposition']).toContain('attachment')
    expect(await download.text()).toBe('%PDF-1.7')
  } finally { await Promise.all([admin.dispose(),operator.dispose(),client.dispose()]) }
})
