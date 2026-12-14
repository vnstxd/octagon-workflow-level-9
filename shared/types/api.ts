export type RequestItem = (typeof import('../utils/requests').requests)[number]
export type ApiRequest = Omit<RequestItem, 'author'> & { author?: string; assignee?: string; comments?: string[]; escalationReason?: string; dueAt?: string }
export interface RequestPage {
  items: ApiRequest[]
  total: number
  page: number
  pages: number
}
export interface DirectoryEntry {
  id: number
  name: string
}


export const roles = ['Client', 'Operator', 'Agent', 'Admin'] as const
export interface SessionUser {
  id: number
  name: string
  email: string
  role: typeof roles[number]
}
