import type { ApiRequest, RequestItem } from '../../shared/types/api'

export function normalizeRequest(item: ApiRequest): RequestItem {
  return { ...item, author: item.author || 'Автор не указан' }
}
