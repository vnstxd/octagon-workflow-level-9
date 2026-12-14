import { listUsers } from '../../domains/users/repository'
import { sessionUser } from '../../domains/auth/session'
export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  if (user.role !== 'Operator' && user.role !== 'Admin') return []
  return listUsers()
})
