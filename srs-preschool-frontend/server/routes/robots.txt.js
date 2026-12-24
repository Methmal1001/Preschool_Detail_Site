export default defineEventHandler((event) => {
  const base = useRuntimeConfig(event).public.siteUrl.replace(/\/$/, '')
  setHeader(event, 'content-type', 'text/plain')
  return `User-agent: *\nDisallow: /admin\nDisallow: /portal\nDisallow: /login\nDisallow: /workbench\n\nSitemap: ${base}/sitemap.xml\n`
})
