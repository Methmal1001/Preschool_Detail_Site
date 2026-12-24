import { publicApi } from '~/services/public.js'

/** School details and editable page copy, shared by every page. */
export function useSite() {
  const site = useState('site', () => null)
  const load = async () => {
    const [settings, content] = await Promise.all([publicApi.settings(), publicApi.content()])
    site.value = { settings, content }
  }
  return { site, load, settings: computed(() => site.value.settings), content: computed(() => site.value.content) }
}
