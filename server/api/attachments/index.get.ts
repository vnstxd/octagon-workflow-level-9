import { db } from '../../utils/database'
import { sessionUser } from '../../domains/auth/session'
import { requestId } from '../../domains/requests/input'
import { requireRequest } from '../../domains/requests/repository'

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  const id = requestId(getQuery(event).requestId)
  await requireRequest(user,id)
  return (await (await db()).query<{ id: number; name: string }>(
    'SELECT id,name FROM request_attachments WHERE request_id=$1 ORDER BY slot', [id],
  )).rows
})
