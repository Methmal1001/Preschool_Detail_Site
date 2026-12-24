/** Daily classroom work: attendance, weekly investment, and task progress. Used by teachers and administrators. */
import { store, ApiError } from './mock/store.js'
import { resources } from './resources.js'
import { schoolToday, addDays, weekStart, isWeekend } from '../utils/schoolTime.js'

export const ATTENDANCE_STATUSES = ['Present', 'Late', 'Absent']
const everything = { pageSize: 10000, sort: 'id' }
const childrenOf = async classId => (await resources.students.list({ pageSize: 500, sort: 'name', filters: { classId, status: 'Active' } })).items

export const classroomApi = {
  async attendanceSheet(date, classId) {
    const [children, saved] = await Promise.all([childrenOf(classId), store.list('attendance', { ...everything, filters: { date } })])
    return children.map((child) => {
      const record = saved.items.find(row => row.studentId === child.id)
      return { studentId: child.id, name: child.name, status: record?.status || '', note: record?.note || '' }
    })
  },
  async saveAttendance(date, classId, rows) {
    if (date > schoolToday()) throw new ApiError('Attendance cannot be marked for a future day.')
    if (isWeekend(date)) throw new ApiError('There is no school on this day.')
    const marked = rows.filter(row => row.status).map(({ studentId, status, note }) => ({ date, classId, studentId, status, note }))
    await store.upsertMany('attendance', ['date', 'studentId'], marked)
    return marked.length
  },
  async investmentSheet(week, classId) {
    const [children, saved] = await Promise.all([childrenOf(classId), store.list('investments', everything)])
    return children.map((child) => {
      const mine = saved.items.filter(row => row.studentId === child.id)
      const record = mine.find(row => row.week === week)
      return { studentId: child.id, name: child.name, amount: record?.amount ?? '', note: record?.note || '', before: mine.filter(row => row.week !== week).reduce((sum, row) => sum + row.amount, 0) }
    })
  },
  async saveInvestments(week, classId, rows) {
    const bad = rows.find(row => row.amount !== '' && !(Number(row.amount) >= 0 && Number(row.amount) <= 100000))
    if (bad) throw new ApiError(`Check the amount for ${bad.name}. Use a number from 0 to 100,000.`)
    const filled = rows.filter(row => row.amount !== '' && Number.isFinite(Number(row.amount)))
    const cleared = rows.filter(row => row.amount === '').map(row => row.studentId)
    await store.removeWhere('investments', row => row.week === week && cleared.includes(row.studentId))
    await store.upsertMany('investments', ['week', 'studentId'], filled.map(({ studentId, amount, note }) => ({ week, classId, studentId, amount: Number(amount), note })))
    return filled.length
  },
  async markTask(taskId, studentId, done) {
    if (done) await store.upsertMany('taskProgress', ['taskId', 'studentId'], [{ taskId, studentId }])
    else await store.removeWhere('taskProgress', row => row.taskId === taskId && row.studentId === studentId)
  },
  async doneTasks(studentId) {
    return (await store.list('taskProgress', { ...everything, filters: { studentId } })).items.map(row => row.taskId)
  },
  /** The teacher's morning at a glance. */
  async today() {
    const date = schoolToday()
    const week = weekStart(date)
    const [classes, students, attendance, investments, tasks, progress, updates, parents, linked, applications] = await Promise.all([
      resources.classes.list({ pageSize: 50, sort: 'id' }), resources.students.list({ pageSize: 500, filters: { status: 'Active' } }), store.list('attendance', everything), store.list('investments', { ...everything, filters: { week } }),
      resources.tasks.list({ pageSize: 50, sort: 'id', filters: { date } }), store.list('taskProgress', everything), resources.updates.list({ pageSize: 20, filters: { date } }),
      resources.parents.list({ pageSize: 1000, sort: 'name', filters: { status: 'Active' } }), resources.students.list({ pageSize: 1000 }),
      resources.admissions.list({ pageSize: 3, sort: '-createdAt', filters: { status: 'Pending' } })
    ])
    const inClass = classId => students.items.filter(s => !classId || s.classId === classId)
    const days = Array.from({ length: 9 }, (_, i) => addDays(date, i - 8)).filter(d => !isWeekend(d) && attendance.items.some(a => a.date === d)).slice(-5)
    return {
      classes: classes.items.map((c) => {
        const rows = attendance.items.filter(a => a.date === date && a.classId === c.id)
        return { id: c.id, name: c.name, children: inClass(c.id).length, marked: rows.length, present: rows.filter(a => a.status !== 'Absent').length, invested: investments.items.filter(i => i.classId === c.id).length }
      }),
      applications: { total: applications.total, newest: applications.items.map(({ id, childName, guardianName, createdAt }) => ({ id, childName, guardianName, createdAt })) },
      withoutChild: parents.items.filter(p => !linked.items.some(s => Number(s.parentId) === p.id)),
      investedTotal: investments.items.reduce((sum, row) => sum + row.amount, 0),
      tasks: tasks.items.map(task => ({ ...task, done: progress.items.filter(p => p.taskId === task.id).length, of: inClass(Number(task.classId)).length })),
      updates: updates.total,
      attendanceDays: days.map((d) => {
        const rows = attendance.items.filter(a => a.date === d)
        return { label: new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }), value: rows.filter(a => a.status !== 'Absent').length }
      })
    }
  }
}
