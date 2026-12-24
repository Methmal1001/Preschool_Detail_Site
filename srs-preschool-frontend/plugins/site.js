/** Loads school settings before the first render. */
export default defineNuxtPlugin(async () => {
  const { site, load } = useSite()
  if (!site.value) await load()
})
