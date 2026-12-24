/** Loads school settings before the first render, then picks up local demo edits. */
export default defineNuxtPlugin(async (nuxtApp) => {
  const { site, load } = useSite()
  if (!site.value) await load()
  if (import.meta.client) nuxtApp.hook('app:mounted', load)
})
