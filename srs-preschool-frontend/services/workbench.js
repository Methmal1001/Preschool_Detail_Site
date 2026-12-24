/** The children's workbench. Needs a login; parents only reach their own children. */
import { http, orNull } from './http.js'

export const workbenchApi = {
  /** Word sets, play activities, today's tasks and the classes. */
  everything: () => http.get('/workbench'),
  wordSet: id => orNull(http.get(`/workbench/words/${encodeURIComponent(id)}`)),
  playActivity: id => orNull(http.get(`/workbench/play/${encodeURIComponent(id)}`)),
  /** The school calendar with class dates. */
  calendar: (from, to) => http.get('/workbench/calendar', { from, to }),
  doneTasks: studentId => http.get(`/workbench/progress/${studentId}`),
  markTask: (taskId, studentId, done) => http.post(`/workbench/progress/${studentId}`, { taskId, done })
}
