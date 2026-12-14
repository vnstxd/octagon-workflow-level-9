import { z } from 'zod'
import { priorities, statuses } from '../../../shared/utils/requests'

export const requestInput = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(3000),
  priority: z.enum(priorities).default('Обычный'),
})
export const changes = z.discriminatedUnion('field', [
  z.object({ field: z.literal('priority'), value: z.enum(priorities) }),
  z.object({ field: z.literal('status'), value: z.enum(statuses), reason: z.string().trim().min(1).max(1000).optional() }),
  z.object({ field: z.literal('assignee'), value: z.string().trim().max(120) }),
  z.object({ field: z.literal('comment'), value: z.string().trim().min(1).max(1000), submissionKey: z.uuid().optional() }),
])
export function requestId(value: unknown) {
  const id = z.coerce.number().int().min(1).max(2147483647).safeParse(value)
  if (!id.success) throw createError({ statusCode: 400 })
  return id.data
}
