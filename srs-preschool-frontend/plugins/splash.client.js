/** Lifts the splash screen once the page is ready, but never before its short animation has played. */
const SHOW_FOR = 1900
export default defineNuxtPlugin((nuxtApp) => {
  const splash = document.getElementById('splash')
  if (!splash) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const lift = () => setTimeout(() => {
    splash.classList.add('out')
    setTimeout(() => splash.remove(), calm ? 0 : 600)
  }, Math.max(0, (calm ? 600 : SHOW_FOR) - performance.now()))
  nuxtApp.hook('app:error', lift)
  onNuxtReady(lift)
  // Show the name typed in System settings.
  nuxtApp.hook('app:mounted', () => {
    const { settings } = useSite()
    watch(() => settings.value?.schoolName, (name) => { if (name) splash.querySelector('.sp-name').textContent = name }, { immediate: true })
  })
})
