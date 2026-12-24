import { canOpen } from '~/utils/adminModules.js'

export default defineNuxtRouteMiddleware(async (to) => {
  const { session } = useAuth()
  const inPortal = /^\/portal(\/|$)/.test(to.path)
  const inAdmin = /^\/admin(\/|$)/.test(to.path)
  const role = session.value?.role

  if (needsLogin(to.path) && !role) return navigateTo({ path: '/login', query: { next: to.fullPath } })
  if (inPortal && role !== 'Parent') return navigateTo('/admin')
  if (inAdmin && role === 'Parent') return navigateTo('/portal')
  if (inAdmin && !canOpen(role, to.path.split('/')[2] || 'dashboard')) {
    if (import.meta.client) useToast().error('Your role does not have access to that section.')
    return navigateTo('/admin')
  }
  if (to.path === '/login' && role) return navigateTo(homeFor(role))

  // The first thing a new parent does is add their child.
  const open = ['/portal/welcome', '/portal/account'].includes(to.path)
  if (import.meta.client && role === 'Parent' && (inPortal || to.path.startsWith('/workbench')) && !open && !await useFamily().hasChildren()) return navigateTo('/portal/welcome')
})
