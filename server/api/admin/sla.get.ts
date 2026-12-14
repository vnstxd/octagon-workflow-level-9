import { adminOverview, requireAdmin } from '../../domains/sla/service'
export default defineEventHandler(async event => {
  await requireAdmin(event)
  return adminOverview()
})
