import { visibleRequests } from '../../domains/requests/repository'
import { sessionUser } from '../../domains/auth/session'
import type { RequestPage } from '../../../shared/types/api'

export default defineEventHandler(async (event): Promise<RequestPage> => {
  const user = await sessionUser(event)
  const query = getQuery(event)
  if (query.simulate === '429' || query.simulate === '500') {
    if (process.env.NODE_ENV === 'development') throw createError({ statusCode: Number(query.simulate) })
  }
  const search = typeof query.q === 'string' ? query.q.trim().toLocaleLowerCase('ru') : ''
  const items = (await visibleRequests(user)).filter(item =>
    (!search || item.title.toLocaleLowerCase('ru').includes(search) || String(item.id) === search)
    && (!query.status || query.status === item.status)
    && (!query.priority || query.priority === item.priority),
  )
  if (query.sort !== 'oldest') items.reverse()
  const pages = Math.max(1, Math.ceil(items.length / 6))
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(query.page)) || 1))
  return { items: items.slice((page - 1) * 6, page * 6), total: items.length, page, pages }
})
