import { onSignedOut } from '~/services/http.js'

/** When the login has ended (after eight hours, or a new password), go to the sign-in page and come back afterwards. */
export default defineNuxtPlugin((nuxtApp) => {
  onSignedOut(() => nuxtApp.runWithContext(() => {
    const { session } = useAuth()
    if (!session.value) return
    session.value = null
    useToast().error('Please sign in again.')
    const { currentRoute } = useRouter()
    return navigateTo(needsLogin(currentRoute.value.path) ? { path: '/login', query: { next: currentRoute.value.fullPath } } : '/login')
  }))
})
