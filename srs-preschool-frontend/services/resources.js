/**
 * Generic CRUD services, one per backend module.
 * Phase 4: replace the `store` calls with HTTP calls to `/api/<module>`; callers do not change.
 */
import { store, ApiError } from './mock/store.js'

const SEARCH_FIELDS = {
  programs: ['title', 'ageGroup', 'description'],
  classes: ['name', 'room'],
  activities: ['title', 'summary', 'category'],
  events: ['title', 'location', 'category'],
  announcements: ['title', 'body'],
  staff: ['name', 'designation', 'qualification'],
  gallery: ['title'],
  testimonials: ['parentName', 'review'],
  parents: ['name', 'email', 'phone'],
  students: ['name'],
  admissions: ['childName', 'guardianName', 'reference', 'email'],
  messages: ['name', 'email', 'subject', 'message'],
  notifications: ['title', 'body'],
  updates: ['title', 'body'],
  galleryCategories: ['name'],
  sections: ['title', 'text'],
  accounts: ['name', 'email'],
  tasks: ['title', 'titleSi'],
  calendar: ['title', 'note'],
  wordSets: ['title', 'titleSi'],
  playActivities: ['title', 'titleSi', 'type']
}

/** Records that would be orphaned by a delete. The database enforces the same rules with foreign keys. */
const DEPENDENTS = {
  programs: [['classes', 'programId', 'classes'], ['admissions', 'programId', 'applications']],
  classes: [['students', 'classId', 'students']],
  staff: [['classes', 'teacherId', 'classes']],
  parents: [['students', 'parentId', 'children'], ['admissions', 'parentId', 'applications']],
  galleryCategories: [['gallery', 'categoryId', 'gallery items'], ['sections', 'categoryId', 'sections']]
}

/** Records that belong to another record and are deleted with it. */
const OWNED = {
  students: [['attendance', 'studentId'], ['investments', 'studentId'], ['taskProgress', 'studentId']],
  tasks: [['taskProgress', 'taskId']],
  parents: [['accounts', 'parentId']]
}

async function removeSafely(name, id) {
  for (const [other, key, label] of DEPENDENTS[name] || []) {
    const { total } = await store.list(other, { pageSize: 1, filters: { [key]: id } })
    if (total) throw new ApiError(`This cannot be deleted because ${total} ${label} still use it. Move or remove them first.`, 409)
  }
  await store.remove(name, id)
  for (const [other, key] of OWNED[name] || []) await store.removeWhere(other, row => String(row[key]) === String(id))
}

const createResource = name => ({
  list: params => store.list(name, { searchFields: SEARCH_FIELDS[name], ...params }),
  get: id => store.get(name, id),
  create: data => store.create(name, data),
  update: (id, data) => store.update(name, id, data),
  remove: id => removeSafely(name, id)
})

export const resources = Object.fromEntries(Object.keys(SEARCH_FIELDS).map(name => [name, createResource(name)]))
