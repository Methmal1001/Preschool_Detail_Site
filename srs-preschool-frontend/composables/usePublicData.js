/**
 * Server-renders public data, then refreshes once in the browser so that
 * edits made in this browser's demo dashboard show up on the website.
 */
export function usePublicData(key, fetcher, options) {
  const result = useAsyncData(key, fetcher, options)
  // During hydration a refresh would only return the server payload, so wait until the app is ready.
  if (getCurrentInstance()) onMounted(() => onNuxtReady(() => result.refresh()))
  return result
}
