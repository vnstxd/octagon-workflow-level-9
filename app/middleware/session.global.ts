import type { SessionUser } from '#shared/types/api'

export default defineNuxtRouteMiddleware(async (to, from) => {
  if (!['/dashboard', '/profile', '/requests', '/admin'].some(path => to.path === path || to.path.startsWith(path + '/'))) return
  const user = useState<SessionUser | null>('workflow-user', () => null)
  if (import.meta.client && to.path === from.path && user.value) return
  try {
    user.value = await useRequestFetch()<SessionUser>('/api/auth/session')
  } catch {
    user.value = null
    return navigateTo('/login')
  }
})



