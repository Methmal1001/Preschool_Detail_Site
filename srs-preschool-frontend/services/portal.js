/** Parent portal data. Every call is limited to the signed-in parent's own records. */
import { store, ApiError } from './mock/store.js'
import { resources } from './resources.js'
import { publicApi } from './public.js'
import { schoolToday } from '../utils/schoolTime.js'

const childFields = ({ name, dateOfBirth, gender, classId, emergencyContact, medicalNotes }) => ({ name, dateOfBirth, gender, classId: Number(classId), emergencyContact, medicalNotes })

export const createPortalApi = (session) => {
  const parentId = session.parentId
  const mine = note => note.parentId === null || note.parentId === parentId
  const ownChild = async (id) => {
    const child = await resources.students.get(id)
    if (child.parentId !== parentId) throw new ApiError('You cannot open this record.', 403)
    return child
  }
  const api = {
    profile: () => resources.parents.get(parentId),
    async updateProfile({ name, phone, address, photoConsent }) {
      const saved = await resources.parents.update(parentId, { name, phone, address, photoConsent })
      await resources.accounts.update(session.id, { name })
      return saved
    },
    async children() {
      const [students, classes, staff] = await Promise.all([
        resources.students.list({ pageSize: 20, filters: { parentId } }), resources.classes.list({ pageSize: 50 }), resources.staff.list({ pageSize: 50 })
      ])
      return students.items.map((child) => {
        const cls = classes.items.find(c => c.id === Number(child.classId))
        return { ...child, className: cls?.name || 'Not assigned yet', schedule: cls?.schedule || '', room: cls?.room || '', teacher: staff.items.find(s => s.id === Number(cls?.teacherId))?.name || 'To be confirmed' }
      })
    },
    /** A parent adds their own children after signing in. The teacher sees them straight away. */
    addChild: data => resources.students.create({ ...childFields(data), parentId, enrolledOn: schoolToday(), status: 'Active', addedByParent: true }),
    async updateChild(id, data) {
      await ownChild(id)
      return resources.students.update(id, childFields(data))
    },
    /** Everything for the home calendar: announcements, events, class dates and daily updates. */
    async calendar(from, to) {
      const [items, updates] = await Promise.all([publicApi.calendar(from, to), api.updates()])
      return [...items, ...updates.filter(u => u.date >= from && u.date <= to).map(u => ({ key: `update-${u.id}`, date: u.date, title: u.title, type: 'Daily update', note: u.body, image: u.image, classId: u.classId }))]
    },
    async applications() {
      const [rows, programs] = await Promise.all([resources.admissions.list({ pageSize: 50, filters: { parentId } }), resources.programs.list({ pageSize: 50 })])
      return rows.items.map(row => ({ ...row, program: programs.items.find(p => p.id === Number(row.programId))?.title || '' }))
    },
    async notifications() {
      const { items } = await resources.notifications.list({ pageSize: 100 })
      return items.filter(mine).map(({ readBy, ...note }) => ({ ...note, read: readBy.includes(parentId) }))
    },
    async markRead(id) {
      const note = await resources.notifications.get(id)
      if (!mine(note)) throw new ApiError('You cannot open this notification.', 403)
      if (!note.readBy.includes(parentId)) await resources.notifications.update(id, { readBy: [...note.readBy, parentId] })
    },
    /** Updates for both classes, plus the classes of this parent's own children. */
    async updates() {
      const [updates, students] = await Promise.all([resources.updates.list({ pageSize: 100, sort: '-date' }), resources.students.list({ pageSize: 20, filters: { parentId } })])
      const mineToo = students.items.map(s => Number(s.classId))
      return updates.items.filter(u => !Number(u.classId) || mineToo.includes(Number(u.classId)))
    },
    async attendance(childId) {
      await ownChild(childId)
      return (await store.list('attendance', { pageSize: 1000, sort: '-date', filters: { studentId: childId } })).items
    },
    async investments(childId) {
      await ownChild(childId)
      return (await store.list('investments', { pageSize: 1000, sort: '-week', filters: { studentId: childId } })).items
    },
    async messages() {
      return (await resources.messages.list({ pageSize: 50, filters: { parentId } })).items
    },
    async sendMessage({ subject, message }) {
      const parent = await store.get('parents', parentId)
      return resources.messages.create({ name: parent.name, email: parent.email, phone: parent.phone, subject, message, status: 'New', reply: '', parentId })
    }
  }
  return api
}
