import { createPortalApi } from '~/services/portal.js'

/** Remembers which parent already has a child, so the check runs once per sign-in. */
export function useFamily() {
  const { session } = useAuth()
  const ready = useState('family-ready', () => 0)
  const hasChildren = async () => {
    const id = session.value?.parentId
    if (ready.value !== id && (await createPortalApi(session.value).children()).length) ready.value = id
    return ready.value === id
  }
  return { hasChildren }
}
