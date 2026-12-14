import { canTransition } from '../../../shared/utils/status'
import type { z } from 'zod'
import type { SessionUser } from '../../../shared/types/api'
import { db } from '../../utils/database'
import { addComment } from '../comments/repository'
import { visible } from './access'
import type { changes } from './input'
import { requireRequest } from './repository'

export async function updateRequest(user: SessionUser, id: number, change: z.infer<typeof changes>) {
  const item = await requireRequest(user,id)
  if (change.field === 'comment') {
    await addComment(user,id,change.value,change.submissionKey)
    return requireRequest(user,id)
  }
  if (user.role === 'Client' || (user.role === 'Agent' && change.field !== 'status')) {
    throw createError({ statusCode: 403 })
  }
  const database = await db()
  let updated
  if (change.field === 'status') {
    if (change.value === 'Эскалация') {
      if (!change.reason) throw createError({ statusCode: 400 })
      if (item.status === 'Завершена') throw createError({ statusCode: 409 })
      const escalated = await database.query(`WITH changed AS (
        UPDATE workflow_requests r SET status=$4,escalation_reason=$5
        WHERE ${visible} AND r.id=$3 AND r.status=$6 RETURNING id,owner_id
      )
      INSERT INTO request_events(request_id,recipient_id,kind)
        SELECT id,owner_id,'escalated' FROM changed RETURNING id`,
      [user.role,user.id,id,change.value,change.reason,item.status])
      if (!escalated.rows.length) throw createError({ statusCode: 409 })
      return requireRequest(user,id)
    }
    if (!canTransition(item.status, change.value)) throw createError({ statusCode: 409 })
    updated = await database.query(`UPDATE workflow_requests r SET status=$4
      WHERE ${visible} AND r.id=$3 AND r.status=$5 RETURNING r.id`, [user.role,user.id,id,change.value,item.status])
  } else if (change.field === 'priority') {
    updated = await database.query(`UPDATE workflow_requests r SET priority=$4
      WHERE ${visible} AND r.id=$3 RETURNING r.id`, [user.role,user.id,id,change.value])
  } else {
    updated = await database.query(`UPDATE workflow_requests r SET assignee_id=(
      SELECT id FROM workflow_users WHERE active AND role='Agent' AND name=$4 ORDER BY id LIMIT 1
    ) WHERE ${visible} AND r.id=$3 AND ($4='' OR EXISTS (
      SELECT 1 FROM workflow_users WHERE active AND role='Agent' AND name=$4
    )) RETURNING r.id`, [user.role,user.id,id,change.value])
  }
  if (!updated.rows.length) throw createError({ statusCode: 409 })
  if (change.field === 'assignee' && change.value && item.assignee !== change.value) {
    await database.query(`INSERT INTO request_events(request_id,recipient_id,kind)
      SELECT id,assignee_id,'assigned' FROM workflow_requests WHERE id=$1 AND assignee_id IS NOT NULL`, [id])
  }
  return requireRequest(user,id)
}

