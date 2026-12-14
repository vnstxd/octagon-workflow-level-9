import { adminOverview, requireAdmin, saveSla, slaInput } from '../../domains/sla/service'
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const result = slaInput.safeParse(await readBody(event))
  if (!result.success) throw createError({ statusCode: 400 })
  await saveSla(result.data)
  return adminOverview()
})
