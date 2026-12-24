/**
 * Read-only data for the public website.
 * Only published or approved records pass through here, and only the fields a visitor may see.
 */
import { store } from './mock/store.js'
import { resources } from './resources.js'

const today = () => new Date().toISOString().slice(0, 10)
const published = { published: true }

export const publicApi = {
  settings: () => store.getDocument('settings'),
  content: () => store.getDocument('content'),
  async programs() {
    return (await resources.programs.list({ pageSize: 50, sort: 'order', filters: published })).items
  },
  program: slug => store.find('programs', item => item.slug === slug && item.published),
  async classes() {
    const { items } = await resources.classes.list({ pageSize: 50, sort: 'id', filters: published })
    return items.map(({ id, name, programId, capacity, schedule }) => ({ id, name, programId, capacity, schedule }))
  },
  async activities() {
    return (await resources.activities.list({ pageSize: 50, sort: 'id', filters: published })).items
  },
  async upcomingEvents(pageSize = 50) {
    return (await resources.events.list({ pageSize, sort: 'date', filters: { ...published, from: today() } })).items
  },
  pastEvents: (params = {}) => resources.events.list({ pageSize: 6, ...params, sort: '-date', filters: { ...published, before: today() } }),
  event: slug => store.find('events', item => item.slug === slug && item.published),
  async announcements(pageSize = 20) {
    const { items } = await resources.announcements.list({ pageSize, sort: '-date', filters: published })
    return items.sort((a, b) => Number(b.pinned) - Number(a.pinned))
  },
  async staff() {
    return (await resources.staff.list({ pageSize: 50, sort: 'id', filters: published })).items
  },
  async gallery() {
    const [media, categories] = await Promise.all([
      resources.gallery.list({ pageSize: 200, filters: { ...published, consentConfirmed: true } }),
      resources.galleryCategories.list({ pageSize: 50, sort: 'id' })
    ])
    const names = Object.fromEntries(categories.items.map(c => [c.id, c.name]))
    return { categories: categories.items, items: media.items.map(item => ({ ...item, category: names[item.categoryId] || 'Other' })) }
  },
  async testimonials() {
    const { items } = await resources.testimonials.list({ pageSize: 50, filters: { status: 'Approved' } })
    return items.map(({ id, parentName, childClass, classConsent, rating, review, photo }) => ({ id, parentName, childClass: classConsent ? childClass : '', rating, review, photo }))
  }
}
