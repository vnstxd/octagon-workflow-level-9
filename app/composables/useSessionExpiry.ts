import type { SessionUser } from '#shared/types/api'

export function useSessionExpiry() {
  const user = useState<SessionUser | null>('workflow-user', () => null)
  return async function handleSessionExpiry(failure: unknown) {
    if ((failure as { statusCode?: number } | null)?.statusCode !== 401) return false
    user.value = null
    clearNuxtData()
    await navigateTo('/login', { replace: true })
    return true
  }
}
