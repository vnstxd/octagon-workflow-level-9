import { db } from '../../utils/database'
import { sessionUser } from '../../domains/auth/session'
import { requestId } from '../../domains/requests/input'
import { visible } from '../../domains/requests/access'

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  const id = requestId(getRouterParam(event,'id'))
  const { rows } = await (await db()).query<{ name: string; content: Uint8Array }>(
    `SELECT a.name,a.content FROM request_attachments a JOIN workflow_requests r ON r.id=a.request_id
      WHERE ${visible} AND a.id=$3`, [user.role,user.id,id])
  if (!rows[0]) throw createError({ statusCode: 404 })
  setResponseHeader(event,'content-type','application/octet-stream')
  setResponseHeader(event,'x-content-type-options','nosniff')
  setResponseHeader(event,'content-disposition',"attachment; filename*=UTF-8''" + encodeURIComponent(rows[0].name).replace(/'/g,'%27'))
  return Buffer.from(rows[0].content)
})
