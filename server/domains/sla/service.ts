import { z } from 'zod'
import type { H3Event } from 'h3'
import { db } from '../../utils/database'
import { sessionUser } from '../auth/session'

export const slaInput = z.object({
  critical: z.number().int().min(1).max(8760),
  high: z.number().int().min(1).max(8760),
  normal: z.number().int().min(1).max(8760),
  low: z.number().int().min(1).max(8760),
})
export type Sla = z.infer<typeof slaInput>

export async function requireAdmin(event: H3Event) {
  const user = await sessionUser(event)
  if (user.role !== 'Admin') throw createError({ statusCode: 403 })
}

export async function adminOverview() {
  const sql = await db()
  const [settings, status, deadlines, agents] = await Promise.all([
    sql.query<Sla>('SELECT critical,high,normal,low FROM sla_policy WHERE id=1'),
    sql.query<{ label: string; count: number }>('SELECT status AS label,count(*)::int AS count FROM workflow_requests GROUP BY status ORDER BY status'),
    sql.query<{ overdue: number; dueSoon: number }>(`SELECT
      count(*) FILTER (WHERE due_at <= now())::int AS overdue,
      count(*) FILTER (WHERE due_at > now() AND due_at <= now()+interval '1 hour')::int AS "dueSoon"
      FROM workflow_requests WHERE status <> 'Завершена'`),
    sql.query<{ label: string; count: number }>(`SELECT u.name AS label,count(r.id)::int AS count
      FROM workflow_users u LEFT JOIN workflow_requests r ON r.assignee_id=u.id AND r.status<>'Завершена'
      WHERE u.role='Agent' AND u.active GROUP BY u.id,u.name ORDER BY u.name`),
  ])
  return { settings: settings.rows[0]!, status: status.rows, deadlines: deadlines.rows[0]!, agents: agents.rows }
}

export async function saveSla(values: Sla) {
  await (await db()).query('UPDATE sla_policy SET critical=$1,high=$2,normal=$3,low=$4 WHERE id=1',
    [values.critical,values.high,values.normal,values.low])
}
