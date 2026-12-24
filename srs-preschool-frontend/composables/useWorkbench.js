import { classroomApi } from '~/services/classroom.js'
import { createPortalApi } from '~/services/portal.js'

const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode: progress lasts for this visit only */ } }

/**
 * Who is using the workbench, which class they see, their stars and finished tasks.
 * Signed-in parents pick their child and progress reaches the teacher. Visitors keep progress on this device.
 */
export function useWorkbench() {
  const { session, isParent } = useAuth()
  const classId = useState('wb-class', () => 1)
  const children = useState('wb-children', () => [])
  const child = useState('wb-child', () => null)
  const stars = useState('wb-stars', () => 0)
  const done = useState('wb-done', () => [])
  const starKey = () => `srs-stars:${child.value?.id || 'guest'}`
  const doneKey = () => `srs-done:${schoolToday()}`

  const loadProgress = async () => {
    stars.value = read(starKey(), 0)
    done.value = child.value ? await classroomApi.doneTasks(child.value.id) : read(doneKey(), [])
  }
  const start = async () => {
    children.value = isParent.value ? await createPortalApi(session.value).children() : []
    child.value = children.value.find(c => c.id === child.value?.id) || children.value[0] || null
    classId.value = child.value ? Number(child.value.classId) : read('srs-class', classId.value)
    await loadProgress()
  }
  const chooseChild = async (next) => { child.value = next; classId.value = Number(next.classId); await loadProgress() }
  const chooseClass = (id) => { classId.value = id; write('srs-class', id) }
  const addStars = (count) => { stars.value += count; write(starKey(), stars.value) }
  const toggleTask = async (taskId) => {
    const finished = !done.value.includes(taskId)
    done.value = finished ? [...done.value, taskId] : done.value.filter(id => id !== taskId)
    addStars(finished ? 1 : -1)
    if (child.value) await classroomApi.markTask(taskId, child.value.id, finished)
    else write(doneKey(), done.value)
    return finished
  }
  const forClass = item => !Number(item.classId) || Number(item.classId) === classId.value
  return { classId, children, child, stars, done, start, chooseChild, chooseClass, addStars, toggleTask, forClass }
}
