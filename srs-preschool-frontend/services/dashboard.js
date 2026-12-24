import { resources } from './resources.js'
import { schoolToday } from '../utils/schoolTime.js'

export async function getDashboard() {
  const all = { pageSize: 5000 }
  const today = schoolToday()
  const [admissions, parents, programs, events, messages] = await Promise.all([
    resources.admissions.list(all), resources.parents.list(all), resources.programs.list({ ...all, filters: { published: true } }),
    resources.events.list({ ...all, sort: 'date', filters: { from: today, published: true } }), resources.messages.list(all)
  ])
  const count = status => admissions.items.filter(a => a.status === status).length
  const now = new Date()
  const byMonth = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1))
    const key = date.toISOString().slice(0, 7)
    return { label: date.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }), value: admissions.items.filter(a => a.createdAt.startsWith(key)).length }
  })
  return {
    totals: { applications: admissions.total, pending: count('Pending'), approved: count('Approved'), parents: parents.total, programs: programs.total, events: events.total },
    byMonth,
    byStatus: ['Pending', 'Under Review', 'Approved', 'Waitlisted', 'Rejected'].map(label => ({ label, value: count(label) })),
    recentApplications: admissions.items.slice(0, 6),
    recentMessages: messages.items.slice(0, 5),
    upcomingEvents: events.items.slice(0, 4),
    unread: messages.items.filter(m => m.status === 'New').length
  }
}
