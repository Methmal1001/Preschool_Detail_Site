const DAY_START = 6 * 60 + 30 // 6.30 am
const DAY_END = 17 * 60 // 5.00 pm

/** auto: light from 6.30 am to 5.00 pm and dark otherwise. A manual choice is kept until it is changed. */
export function useTheme() {
  const mode = useCookie('srs_theme', { default: () => 'auto', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const dark = useState('theme-dark', () => false)
  const apply = () => {
    const now = new Date()
    const minutes = now.getHours() * 60 + now.getMinutes()
    dark.value = mode.value === 'dark' || (mode.value !== 'light' && (minutes < DAY_START || minutes >= DAY_END))
    document.documentElement.classList.toggle('dark', dark.value)
  }
  const setMode = (value) => { mode.value = value; apply() }
  return { mode, dark, apply, setMode }
}
