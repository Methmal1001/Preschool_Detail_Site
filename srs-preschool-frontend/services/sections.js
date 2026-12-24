/** Sections that admins and teachers build for the main home page and the parents' home. */
import { resources } from './resources.js'

export const PLACES = { site: 'Main home page', parents: 'Parents’ home' }

/** Published sections for one place, in order, together with the photos or activities they show. */
export async function sectionsFor(place, classIds = null) {
  const all = { pageSize: 200, filters: { published: true } }
  const { items } = await resources.sections.list({ ...all, sort: 'order', filters: { published: true, showOn: [PLACES[place], 'Both'] } })
  const sections = items.filter(s => !classIds || !Number(s.classId) || classIds.includes(Number(s.classId)))
  const [media, play] = await Promise.all([
    sections.some(s => s.kind === 'Photos') ? resources.gallery.list({ ...all, filters: { published: true, consentConfirmed: true, type: 'image' } }) : null,
    sections.some(s => s.kind === 'Play activities') ? resources.playActivities.list({ ...all, sort: 'order' }) : null
  ])
  return sections.map((s) => {
    if (s.kind === 'Photos') return { ...s, photos: media.items.filter(p => !Number(s.categoryId) || Number(p.categoryId) === Number(s.categoryId)).slice(0, 8) }
    if (s.kind === 'Play activities') return { ...s, play: play.items.filter(p => (s.playType === 'All types' || p.type === s.playType) && (!classIds || !Number(p.classId) || classIds.includes(Number(p.classId)))).slice(0, 8) }
    return s
  })
}

/** Moves a section one step up (-1) or down (1) among the sections that appear in the same place. */
export async function moveSection(id, step) {
  const { items } = await resources.sections.list({ pageSize: 1000, sort: 'order' })
  const from = items.findIndex(s => s.id === id)
  const together = (a, b) => a.showOn === b.showOn || a.showOn === 'Both' || b.showOn === 'Both'
  let to = from + step
  while (items[to] && !together(items[from], items[to])) to += step
  if (!items[to]) return
  items.splice(to, 0, ...items.splice(from, 1))
  for (const [i, section] of items.entries()) if (section.order !== i + 1) await resources.sections.update(section.id, { order: i + 1 })
}
