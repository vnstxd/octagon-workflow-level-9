import { z } from 'zod'
import { db, passwordMatches } from '../../utils/database'
import { startSession } from '../../domains/auth/session'
import type { SessionUser } from '../../../shared/types/api'

const credentials = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(128) })
export default defineEventHandler(async event => {
  const body = credentials.safeParse(await readBody(event))
  if (!body.success) throw createError({ statusCode: 400 })
  const { rows } = await (await db()).query<SessionUser & { password_hash: string }>(
    'SELECT id,name,email,role,password_hash FROM workflow_users WHERE email=$1 AND active', [body.data.email.trim().toLowerCase()])
  const user = rows[0]
  if (!user || !passwordMatches(body.data.password, user.password_hash)) throw createError({ statusCode: 401 })
  await startSession(event, user.id)
  return { id: user.id, name: user.name, email: user.email, role: user.role }
})
