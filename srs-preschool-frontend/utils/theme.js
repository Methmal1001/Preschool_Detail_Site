/** Full class names per brand colour, so Tailwind can see them. */
export const THEMES = {
  sky: { soft: 'bg-sky-100', mid: 'bg-sky-200', strong: 'scope-light bg-sky-300', text: 'text-sky-700', dot: 'bg-sky-400' },
  sun: { soft: 'bg-sun-100', mid: 'bg-sun-200', strong: 'scope-light bg-sun-300', text: 'text-sun-600', dot: 'bg-sun-400' },
  blush: { soft: 'bg-blush-100', mid: 'bg-blush-200', strong: 'scope-light bg-blush-300', text: 'text-blush-600', dot: 'bg-blush-400' },
  mint: { soft: 'bg-mint-100', mid: 'bg-mint-200', strong: 'scope-light bg-mint-300', text: 'text-mint-600', dot: 'bg-mint-400' },
  lav: { soft: 'bg-lav-100', mid: 'bg-lav-200', strong: 'scope-light bg-lav-300', text: 'text-lav-600', dot: 'bg-lav-400' }
}
export const THEME_KEYS = Object.keys(THEMES)
export const themeOf = key => THEMES[key] || THEMES.sky
export const themeAt = index => THEMES[THEME_KEYS[index % THEME_KEYS.length]]
