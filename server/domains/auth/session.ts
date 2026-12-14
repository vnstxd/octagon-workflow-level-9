import { createHash, randomBytes } from 'node:crypto'
import type { H3Event } from 'h3'
import { db } from '../../utils/database'
import type { SessionUser } from '../../../shared/types/api'

const cookie = 'workflow_session'
const maxAge = 8 * 60 * 60
const hash = (token: string) => createHash('sha256').update(token).digest('hex')

export async function sessionUser(event: H3Event): Promise<SessionUser> {
  const token = getCookie(event, cookie)
  if (!token) throw createError({ statusCode: 401 })
  const { rows } = await (await db()).query<SessionUser>(`SELECT u.id,u.email,u.name,u.role FROM sessions s
    JOIN workflow_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active`, [hash(token)])
  if (!rows[0]) throw createError({ statusCode: 401 })
  return rows[0]
}
export async function clearWorkflowSession(event: H3Event) {
  const token = getCookie(event, cookie)
  if (token) await (await db()).query('DELETE FROM sessions WHERE token_hash=$1', [hash(token)])
  deleteCookie(event, cookie, { path: '/' })
}
export async function startSession(event: H3Event, userId: number) {
  await clearWorkflowSession(event)
  const token = randomBytes(32).toString('base64url')
  await (await db()).query('INSERT INTO sessions VALUES ($1,$2,$3)', [hash(token),userId,new Date(Date.now() + maxAge * 1000)])
  setCookie(event, cookie, token, { httpOnly: true, sameSite: 'lax', secure: getRequestURL(event).protocol === 'https:', path: '/', maxAge })
}

