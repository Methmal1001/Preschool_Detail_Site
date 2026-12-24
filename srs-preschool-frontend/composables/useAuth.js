import { authApi } from '~/services/auth.js'

export const homeFor = role => role === 'Parent' ? '/portal' : '/admin'

/** Phase 1 session. The cookie only decides which demo screens open; the API enforces access from Phase 3. */
export function useAuth() {
  const session = useCookie('srs_session', { sameSite: 'strict', maxAge: 60 * 60 * 8, default: () => null })
  const isParent = computed(() => session.value?.role === 'Parent')
  const isAdmin = computed(() => !!session.value && !isParent.value)

  const login = async (email, password) => { session.value = await authApi.login(email, password) }
  const register = async (data) => { session.value = await authApi.register(data) }
  const logout = async () => {
    session.value = null
    await navigateTo('/login')
  }
  return { session, isParent, isAdmin, login, register, logout }
}
