import { sessionUser } from '../../domains/auth/session'
import { db } from '../../utils/database'

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  const { rows } = await (await db()).query<{ requestId: number; kind: string; date: string }>(`
    SELECT request_id AS "requestId",kind,created_at::text AS date FROM request_events WHERE recipient_id=$1
    UNION ALL SELECT id,'sla',due_at::text FROM workflow_requests
      WHERE (owner_id=$1 OR assignee_id=$1) AND status<>'Завершена' AND due_at BETWEEN now() AND now()+interval '1 hour'
    ORDER BY date DESC LIMIT 50`, [user.id])
  return rows
})
