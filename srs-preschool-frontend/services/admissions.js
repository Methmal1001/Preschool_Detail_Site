import { store, ApiError } from './mock/store.js'
import { resources } from './resources.js'
import { schoolToday } from '../utils/schoolTime.js'

export const ADMISSION_STATUSES = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Waitlisted']

/** What each status means, in words for the family. */
export const ADMISSION_MEANING = {
  Pending: 'We have received the application and will start checking it soon.',
  'Under Review': 'Our teachers are looking at the application now.',
  Approved: 'Good news: your child has a place at SRS Preschool! We will contact you about the next steps.',
  Rejected: 'We are sorry, we cannot offer a place this time. Please call us if you would like to talk about it.',
  Waitlisted: 'The class is full right now. We will contact you when a place opens.'
}

function newReference() {
  const digits = crypto.getRandomValues(new Uint32Array(1))[0] % 900000 + 100000
  return `SRS-${new Date().getFullYear()}-${digits}`
}

export const admissionsApi = {
  /** Open to everyone. A signed-in parent's application is linked to their login; staff applications are linked by email. */
  async submit(form, session) {
    const { consentTerms, consentAccurate, ...data } = form
    const parent = session?.role === 'Parent' ? { id: session.parentId } : session && await store.find('parents', item => item.email.toLowerCase() === data.email.trim().toLowerCase())
    return resources.admissions.create({
      ...data,
      reference: newReference(),
      parentId: parent?.id ?? null,
      status: 'Pending',
      adminNote: '',
      studentId: null,
      timeline: [{ status: 'Pending', at: new Date().toISOString(), note: 'Application received' }]
    })
  },
  /** Needs both the reference and the guardian's email, and returns no medical or contact details. */
  async track(reference, email) {
    const row = await store.find('admissions', item =>
      item.reference.toLowerCase() === reference.trim().toLowerCase() && item.email.toLowerCase() === email.trim().toLowerCase())
    if (!row) throw new ApiError('We could not find an application with that reference number and email. Check both and try again.', 404)
    const { id, childName, programId, status, timeline, createdAt } = row
    return { id, reference: row.reference, childFirstName: childName.split(' ')[0], programId, status, timeline, createdAt }
  },
  async changeStatus(id, status, note) {
    const row = await resources.admissions.get(id)
    const saved = await resources.admissions.update(id, { status, toldAt: null, timeline: [...row.timeline, { status, note, at: new Date().toISOString() }] })
    if (row.parentId) {
      await resources.notifications.create({ title: `Application ${status.toLowerCase()}`, body: note || `The status of application ${row.reference} is now “${status}”.`, type: 'Admission', parentId: row.parentId, readBy: [] })
    }
    return saved
  },
  /** Data retention: permanently deletes rejected applications older than the given number of months. */
  async purgeRejected(months) {
    const limit = new Date()
    limit.setMonth(limit.getMonth() - months)
    const { items } = await resources.admissions.list({ pageSize: 5000, filters: { status: 'Rejected' } })
    const old = items.filter(item => item.createdAt < limit.toISOString())
    for (const item of old) await resources.admissions.remove(item.id)
    return old.length
  },
  /** Turns an approved application into a student record linked to a parent record. */
  async enrol(id, classId) {
    const row = await resources.admissions.get(id)
    if (row.status !== 'Approved') throw new ApiError('Approve the application before enrolling the child.', 409)
    if (row.studentId) throw new ApiError('This child is already enrolled.', 409)
    let parent = await store.find('parents', item => item.email.toLowerCase() === row.email.toLowerCase())
    parent ||= await resources.parents.create({ name: row.guardianName, email: row.email, phone: row.phone, address: row.address, relationship: row.relationship, photoConsent: row.photoConsent, status: 'Active' })
    const student = await resources.students.create({
      name: row.childName, dateOfBirth: row.dateOfBirth, gender: row.gender, classId, parentId: parent.id, enrolledOn: schoolToday(),
      medicalNotes: [row.allergies && `Allergies: ${row.allergies}`, row.medicalNotes].filter(Boolean).join('. '), emergencyContact: row.emergencyPhone, status: 'Active'
    })
    return resources.admissions.update(id, { studentId: student.id, parentId: parent.id })
  }
}
