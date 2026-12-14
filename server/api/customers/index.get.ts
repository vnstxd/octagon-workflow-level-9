import { listCustomers } from '../../domains/customers/repository'
import { sessionUser } from '../../domains/auth/session'
export default defineEventHandler(async event => {
  const user = await sessionUser(event)
  if (user.role === 'Client') return []
  return listCustomers()
})
