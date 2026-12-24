/** Daily classroom work: attendance and weekly investment. Used by teachers and administrators. */
import { http } from './http.js'

export const ATTENDANCE_STATUSES = ['Present', 'Late', 'Absent']

export const classroomApi = {
  attendanceSheet: (date, classId) => http.get('/classroom/attendance', { date, classId }),
  saveAttendance: async (date, classId, rows) => (await http.post('/classroom/attendance', { date, classId, rows })).count,
  // An empty box on the sheet means "nothing entered"; the API uses null for it.
  investmentSheet: async (week, classId) => (await http.get('/classroom/investments', { week, classId })).map(row => ({ ...row, amount: row.amount ?? '' })),
  saveInvestments: async (week, classId, rows) =>
    (await http.post('/classroom/investments', { week, classId, rows: rows.map(({ studentId, name, amount, note }) => ({ studentId, name, note, amount: amount === '' ? null : Number(amount) })) })).count,
  /** The teacher's morning at a glance. */
  today: () => http.get('/classroom/today')
}
