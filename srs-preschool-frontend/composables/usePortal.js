import { createPortalApi } from '~/services/portal.js'

/** Portal calls bound to the signed-in parent, plus a shared unread counter. */
export function usePortal() {
  const { session } = useAuth()
  const unread = useState('unread', () => 0)
  const api = createPortalApi(session.value || {})
  const refreshUnread = async () => { unread.value = (await api.notifications()).filter(n => !n.read).length }
  return { api, unread, refreshUnread }
}
