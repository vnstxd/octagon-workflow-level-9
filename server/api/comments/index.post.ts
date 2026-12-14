import { z } from 'zod'
import { sessionUser } from '../../domains/auth/session'
import { addComment } from '../../domains/comments/repository'
import { requestId } from '../../domains/requests/input'
import { requireRequest } from '../../domains/requests/repository'
const input = z.object({ requestId: z.number().int().positive(), body: z.string().trim().min(1).max(1000), submissionKey: z.uuid().optional() })

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  const parsed = input.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400 })
  setResponseStatus(event,201)
  const id = requestId(parsed.data.requestId)
  await addComment(user,id,parsed.data.body,parsed.data.submissionKey)
  return requireRequest(user,id)
})

