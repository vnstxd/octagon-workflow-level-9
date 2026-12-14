import type { ApiRequest, SessionUser } from '../../../shared/types/api'
import { db } from '../../utils/database'
import { visible } from './access'

const projection = `r.id,r.title,r.description,r.status,r.priority,r.created_on::text AS date,
  r.escalation_reason AS "escalationReason",r.due_at::text AS "dueAt",owner.name AS author,coalesce(assignee.name,'') AS assignee,
  ARRAY(SELECT body FROM comments WHERE request_id=r.id ORDER BY id) AS comments`
const from = `FROM workflow_requests r JOIN workflow_users owner ON owner.id=r.owner_id
  LEFT JOIN workflow_users assignee ON assignee.id=r.assignee_id`
export async function visibleRequests(user: SessionUser, id?: number) {
  const { rows } = await (await db()).query<ApiRequest>(
    `SELECT ${projection} ${from} WHERE ${visible}${id === undefined ? '' : ' AND r.id=$3'} ORDER BY r.id`,
    id === undefined ? [user.role, user.id] : [user.role, user.id, id])
  return rows
}
export async function requireRequest(user: SessionUser, id: number) {
  const [item] = await visibleRequests(user, id)
  if (!item) throw createError({ statusCode: 404 })
  return item
}
