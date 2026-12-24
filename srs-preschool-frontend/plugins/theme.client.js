/** Checks the clock twice a minute, so an open page changes by itself at 6.30 am and 5.00 pm. */
export default defineNuxtPlugin((nuxtApp) => {
  const { apply } = useTheme()
  nuxtApp.hook('app:mounted', () => {
    apply()
    setInterval(apply, 30000)
    document.addEventListener('visibilitychange', apply)
  })
})
