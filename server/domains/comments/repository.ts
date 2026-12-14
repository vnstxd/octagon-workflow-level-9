import type { SessionUser } from '../../../shared/types/api'
import { db } from '../../utils/database'
import { visible } from '../requests/access'

export async function addComment(user: SessionUser, id: number, body: string, submissionKey?: string) {
  const database = await db()
  await database.query(`INSERT INTO comments(request_id,author_id,body,submission_key)
    SELECT r.id,$2,$4,$5 FROM workflow_requests r WHERE ${visible} AND r.id=$3
    ON CONFLICT (request_id,author_id,submission_key) DO NOTHING`,
    [user.role,user.id,id,body,submissionKey ?? null])

}
