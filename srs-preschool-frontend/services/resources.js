/** Create, read and update for every table, and "remove", which switches a record off with a POST. */
import { http } from './http.js'

const PATHS = {
  programs: 'programs', classes: 'classes', activities: 'activities', events: 'events', announcements: 'announcements', staff: 'staff',
  gallery: 'gallery', galleryCategories: 'gallery-categories', testimonials: 'testimonials', sections: 'sections',
  parents: 'parents', students: 'students', admissions: 'admissions', messages: 'messages', notifications: 'notifications', accounts: 'accounts',
  updates: 'updates', tasks: 'tasks', calendar: 'calendar', wordSets: 'word-sets', playActivities: 'play-activities'
}

const createResource = path => ({
  list: ({ filters, ...params } = {}) => http.get(path, { ...params, ...filters }),
  get: id => http.get(`${path}/${id}`),
  /** Who added the record and who changed it last. */
  changes: id => http.get(`${path}/${id}/changes`),
  create: data => http.post(path, data),
  /** Only the values you send are changed. */
  update: (id, data) => http.put(`${path}/${id}`, data),
  /** The row stays in the database with isActiveStatus = 0. */
  remove: id => http.post(`${path}/${id}/delete`)
})

export const resources = Object.fromEntries(Object.entries(PATHS).map(([name, path]) => [name, createResource(`/${path}`)]))
