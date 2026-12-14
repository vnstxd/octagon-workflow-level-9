import { db } from '../../utils/database'
import { sessionUser } from '../../domains/auth/session'
import { requestId } from '../../domains/requests/input'
import { requireRequest } from '../../domains/requests/repository'
import { visible } from '../../domains/requests/access'

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  const id = requestId(getQuery(event).requestId)
  await requireRequest(user,id)
  const limit = 1024 * 1024
  const length = Number(getRequestHeader(event,'content-length'))
  if (!Number.isFinite(length) || length < 1) throw createError({ statusCode: 411 })
  if (length > limit + 8192) throw createError({ statusCode: 413 })
  const file = (await readMultipartFormData(event))?.find(part => part.name === 'file')
  if (!file?.filename || !file.data.length) throw createError({ statusCode: 400 })
  if (file.data.length > limit) throw createError({ statusCode: 413 })
  const name = file.filename.split(/[\\/]/).pop()!.slice(0,120)
  const pdf = /\.pdf$/i.test(name) && file.data.subarray(0,5).toString('ascii') === '%PDF-'
  const png = /\.png$/i.test(name) && file.data.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))
  if (!pdf && !png) throw createError({ statusCode: 415 })
  const sql = await db()
  for (const slot of [1,2,3]) {
    const { rows } = await sql.query<{ id: number; name: string }>(`INSERT INTO request_attachments(request_id,slot,name,content)
      SELECT r.id,$4,$5,$6 FROM workflow_requests r WHERE ${visible} AND r.id=$3
      ON CONFLICT (request_id,slot) DO NOTHING RETURNING id,name`, [user.role,user.id,id,slot,name,file.data])
    if (rows[0]) { setResponseStatus(event,201); return rows[0] }
  }
  throw createError({ statusCode: 409 })
})
