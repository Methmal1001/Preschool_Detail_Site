/**
 * Read-only data for the public website.
 * Only published or approved records pass through here, and only the fields a visitor may see.
 */
import { store } from './mock/store.js'
import { resources } from './resources.js'
import { sectionsFor } from './sections.js'
import { schoolToday, addDays } from '../utils/schoolTime.js'

const today = schoolToday
const published = { published: true }

export const publicApi = {
  settings: () => store.getDocument('settings'),
  content: () => store.getDocument('content'),
  async programs() {
    return (await resources.programs.list({ pageSize: 50, sort: 'order', filters: published })).items
  },
  /** Everything the children's workbench shows. */
  async workbench() {
    const all = { pageSize: 200, sort: 'order', filters: published }
    const [words, play, tasks, classes] = await Promise.all([
      resources.wordSets.list(all), resources.playActivities.list(all),
      resources.tasks.list({ pageSize: 50, sort: 'id', filters: { ...published, date: today() } }), publicApi.classes()
    ])
    return { words: words.items, play: play.items, tasks: tasks.items, classes }
  },
  wordSet: id => store.find('wordSets', item => String(item.id) === String(id) && item.published),
  playActivity: id => store.find('playActivities', item => String(item.id) === String(id) && item.published),
  /** Events, holidays and class dates between two days, as one list. */
  async calendar(from, to) {
    const query = { pageSize: 500, sort: 'date', filters: { ...published, from, before: addDays(to, 1) } }
    const [events, entries, notices] = await Promise.all([resources.events.list(query), resources.calendar.list(query), resources.announcements.list(query)])
    return [
      ...events.items.map(e => ({ key: `event-${e.id}`, date: e.date, title: e.title, type: 'Special event', to: `/events/${e.slug}`, note: `${e.startTime} – ${e.endTime}, ${e.location}`, classId: 0 })),
      ...entries.items.map(e => ({ key: `entry-${e.id}`, date: e.date, title: e.title, type: e.type, note: e.note, classId: e.classId })),
      ...notices.items.map(e => ({ key: `notice-${e.id}`, date: e.date, title: e.title, type: e.category === 'Holiday' ? 'Holiday' : 'Announcement', note: e.body, classId: 0 }))
    ].sort((a, b) => a.date.localeCompare(b.date))
  },
  /** The website calendar leaves out dates that only concern one class. */
  async siteCalendar(from, to) {
    return (await publicApi.calendar(from, to)).filter(item => !item.key.startsWith('entry-'))
  },
  /** The main home page, section by section. Sections for parents only never pass through here. */
  sections: () => sectionsFor('site'),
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
      resources.gallery.list({ pageSize: 200, sort: '-createdAt', filters: { ...published, consentConfirmed: true } }),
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
