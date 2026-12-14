import { sessionUser } from '../../domains/auth/session'
import { requestId } from '../../domains/requests/input'
import { requireRequest } from '../../domains/requests/repository'

export default defineEventHandler(async event =>
  requireRequest(await sessionUser(event), requestId(getRouterParam(event,'id'))),
)
