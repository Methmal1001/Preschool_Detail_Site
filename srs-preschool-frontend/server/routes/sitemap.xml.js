import { publicApi } from '../../services/public.js'

const pages = ['/', '/about', '/programs', '/admissions', '/admissions/apply', '/admissions/status', '/gallery', '/activities', '/events', '/staff', '/testimonials', '/contact', '/privacy', '/terms']

export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig(event).public.siteUrl.replace(/\/$/, '')
  const [programs, upcoming, past] = await Promise.all([publicApi.programs(), publicApi.upcomingEvents(), publicApi.pastEvents({ pageSize: 100 })])
  const urls = [...pages, ...programs.map(p => `/programs/${p.slug}`), ...[...upcoming, ...past.items].map(e => `/events/${e.slug}`)]
  setHeader(event, 'content-type', 'application/xml')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${base}${url}</loc></url>`).join('\n')}\n</urlset>`
})
