const options = { timeZone: 'UTC' }
const toDate = value => new Date(value.length === 10 ? `${value}T00:00:00Z` : value)

export const formatDate = value => value ? toDate(value).toLocaleDateString('en-GB', { ...options, day: 'numeric', month: 'short', year: 'numeric' }) : '–'
export const formatLongDate = value => value ? toDate(value).toLocaleDateString('en-GB', { ...options, weekday: 'long', day: 'numeric', month: 'long' }) : '–'
export const dayNumber = value => toDate(value).getUTCDate()
export const monthShort = value => toDate(value).toLocaleDateString('en-GB', { ...options, month: 'short' })

export function formatTime(value) {
  if (!value) return ''
  const [hours, minutes] = value.split(':').map(Number)
  return `${hours % 12 || 12}.${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`
}
export const formatTimeRange = event => [formatTime(event.startTime), formatTime(event.endTime)].filter(Boolean).join(' – ')

export function formatAge(dateOfBirth) {
  const born = toDate(dateOfBirth)
  const now = new Date()
  let months = (now.getUTCFullYear() - born.getUTCFullYear()) * 12 + now.getUTCMonth() - born.getUTCMonth()
  if (now.getUTCDate() < born.getUTCDate()) months--
  const years = Math.floor(months / 12)
  return `${years} yr ${months % 12} mo`
}
export const formatSize = bytes => bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
export const slugify = text => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
