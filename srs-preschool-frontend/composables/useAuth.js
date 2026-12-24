import { authApi } from '~/services/auth.js'

/** Pages that need a login. Everything else on the website is open to read. */
export const needsLogin = path => /^\/(portal|admin|workbench|admissions\/(apply|status))(\/|$)/.test(path)
export const homeFor = role => role === 'Parent' ? '/portal' : '/admin'

/** Phase 1 session. The cookie only decides which demo screens open; the API enforces access from Phase 3. */
export function useAuth() {
  const session = useCookie('srs_session', { sameSite: 'strict', maxAge: 60 * 60 * 8, default: () => null })
  const isParent = computed(() => session.value?.role === 'Parent')
  const isAdmin = computed(() => !!session.value && !isParent.value)

  const login = async (email, password) => { session.value = await authApi.login(email, password) }
  const logout = async () => {
    session.value = null
    await navigateTo('/login')
  }
  return { session, isParent, isAdmin, login, logout }
}
