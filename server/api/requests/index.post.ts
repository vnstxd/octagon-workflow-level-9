import { db } from '../../utils/database'
import { sessionUser } from '../../domains/auth/session'
import { requestInput } from '../../domains/requests/input'
import { requireRequest } from '../../domains/requests/repository'

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  if (user.role === 'Agent') throw createError({ statusCode: 403 })
  const body = requestInput.safeParse(await readBody(event))
  if (!body.success) throw createError({ statusCode: 400, data: body.error.flatten() })
  const { title, description, priority } = body.data
  const { rows } = await (await db()).query<{ id: number }>(
    `INSERT INTO workflow_requests(owner_id,title,description,status,priority,due_at)
      SELECT $1,$2,$3,$4,$5,now()+make_interval(hours => CASE $5 WHEN 'Критический' THEN critical
      WHEN 'Высокий' THEN high WHEN 'Низкий' THEN low ELSE normal END) FROM sla_policy WHERE id=1 RETURNING id`,
    [user.id,title,description,'Новая',priority])
  setResponseStatus(event,201)
  return requireRequest(user,rows[0]!.id)
})


