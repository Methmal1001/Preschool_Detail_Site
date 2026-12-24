import { http } from './http.js'

export const ADMISSION_STATUSES = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Waitlisted']

/** What each status means, in words for the family. */
export const ADMISSION_MEANING = {
  Pending: 'We have received the application and will start checking it soon.',
  'Under Review': 'Our teachers are looking at the application now.',
  Approved: 'Good news: your child has a place at SRS Preschool! We will contact you about the next steps.',
  Rejected: 'We are sorry, we cannot offer a place this time. Please call us if you would like to talk about it.',
  Waitlisted: 'The class is full right now. We will contact you when a place opens.'
}

export const admissionsApi = {
  /** Open to everyone. The API links a parent's application to their login. Returns { reference }. */
  submit({ documents, ...form }) {
    const body = new FormData()
    body.append('data', JSON.stringify(form))
    for (const { file } of documents) body.append('documents', file)
    return http.post('/admissions/apply', body)
  },
  /** Needs both the reference and the guardian's email, and returns no medical or contact details. */
  track: (reference, email) => http.post('/admissions/track', { reference, email }),
  changeStatus: (id, status, note) => http.post(`/admissions/${id}/status`, { status, note }),
  /** Turns an approved application into a student record linked to a parent record. */
  enrol: (id, classId) => http.post(`/admissions/${id}/enrol`, { classId }),
  /** Data retention: switches off rejected applications older than the given number of months. */
  purgeRejected: async months => (await http.post('/admissions/purge-rejected', { months })).count,
  documentLink: (id, document) => `/api/admissions/${id}/documents/${document.id}`
}
