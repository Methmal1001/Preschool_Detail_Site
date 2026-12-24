/** Checks the clock twice a minute, so an open page changes by itself at 6.30 am and 5.00 pm. */
export default defineNuxtPlugin(() => {
  const { apply } = useTheme()
  // Wait until the server-made page is fully taken over, so the sun and moon icon never mismatches.
  onNuxtReady(() => {
    apply()
    setInterval(apply, 30000)
    document.addEventListener('visibilitychange', apply)
  })
})
