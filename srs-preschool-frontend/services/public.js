/** Read-only data for the public website. The API only sends published records here. */
import { http, orNull } from './http.js'

export const publicApi = {
  settings: () => http.get('/public/settings'),
  content: () => http.get('/public/content'),
  /** The main home page, section by section. Sections for parents only are never part of it. */
  sections: () => http.get('/public/sections'),
  /** Events, holidays and announcements between two days. Class dates need a login: see workbenchApi.calendar. */
  siteCalendar: (from, to) => http.get('/public/calendar', { from, to }),
  /** A small taste of the workbench for visitors. */
  bench: () => http.get('/public/bench'),
  programs: () => http.get('/public/programs'),
  program: slug => orNull(http.get(`/public/programs/${encodeURIComponent(slug)}`)),
  classes: () => http.get('/public/classes'),
  activities: () => http.get('/public/activities'),
  upcomingEvents: async (pageSize = 50) => (await http.get('/public/events', { pageSize })).items,
  pastEvents: (params = {}) => http.get('/public/events', { pageSize: 6, ...params, past: true }),
  event: slug => orNull(http.get(`/public/events/${encodeURIComponent(slug)}`)),
  announcements: (pageSize = 20) => http.get('/public/announcements', { pageSize }),
  staff: () => http.get('/public/staff'),
  gallery: () => http.get('/public/gallery'),
  testimonials: () => http.get('/public/testimonials')
}
