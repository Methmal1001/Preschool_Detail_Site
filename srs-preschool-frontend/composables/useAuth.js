import { authApi } from '~/services/auth.js'

/** Pages that need a login. Everything else on the website is open to read. */
export const needsLogin = path => /^\/(portal|admin|workbench)(\/|$)/.test(path)
export const homeFor = role => role === 'Parent' ? '/portal' : '/admin'

/** This cookie only decides which screens open. The API checks its own token on every call. */
export function useAuth() {
  const session = useCookie('srs_session', { sameSite: 'strict', maxAge: 60 * 60 * 8, default: () => null })
  const isParent = computed(() => session.value?.role === 'Parent')
  const isAdmin = computed(() => !!session.value && !isParent.value)

  const login = async (email, password) => { session.value = await authApi.login(email, password) }
  const logout = async () => {
    await authApi.logout().catch(() => {}) // when the API is off, still leave this screen
    session.value = null
    await navigateTo('/')
  }
  return { session, isParent, isAdmin, login, logout }
}
