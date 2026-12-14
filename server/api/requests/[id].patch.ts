import { sessionUser } from '../../domains/auth/session'
import { requestId, changes } from '../../domains/requests/input'
import { updateRequest } from '../../domains/requests/service'

export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  const body = await readBody(event)
  const parsed = changes.safeParse(body)
  if (!parsed.success) throw createError({ statusCode: 400, data: parsed.error.flatten() })
  if (process.env.NODE_ENV === 'development' && (body.simulate === 409 || body.simulate === 500)) {
    throw createError({ statusCode: body.simulate })
  }
  return updateRequest(user, requestId(getRouterParam(event,'id')), parsed.data)
})
