import { portalApi } from '~/services/portal.js'

/** Portal calls, plus a shared unread counter. */
export function usePortal() {
  const unread = useState('unread', () => 0)
  const refreshUnread = async () => { unread.value = (await portalApi.notifications()).filter(n => !n.read).length }
  return { api: portalApi, unread, refreshUnread }
}
