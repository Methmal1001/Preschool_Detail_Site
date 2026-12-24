/** Dates in Sri Lankan time (UTC+5:30), whatever the clock of the server or device says. */
const OFFSET = 5.5 * 3600000
export const schoolToday = (offsetDays = 0) => new Date(Date.now() + OFFSET + offsetDays * 86400000).toISOString().slice(0, 10)
/** The Sri Lankan date of a saved moment. */
export const dayOf = moment => new Date(Date.parse(moment) + OFFSET).toISOString().slice(0, 10)
export const addDays = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10)
export const weekdayOf = date => new Date(`${date}T00:00:00Z`).getUTCDay()
export const isWeekend = date => [0, 6].includes(weekdayOf(date))
/** Monday of the week that contains the date. */
export const weekStart = date => addDays(date, -((weekdayOf(date) + 6) % 7))
export const minutesNow = () => { const d = new Date(Date.now() + OFFSET); return d.getUTCHours() * 60 + d.getUTCMinutes() }
export const toMinutes = time => time.split(':').reduce((hours, minutes) => Number(hours) * 60 + Number(minutes))
