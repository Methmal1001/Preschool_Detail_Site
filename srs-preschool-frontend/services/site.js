/** Submissions from public visitors. */
import { resources } from './resources.js'

export const siteApi = {
  sendMessage: ({ name, email, phone, subject, message }) =>
    resources.messages.create({ name, email, phone, subject, message, status: 'New', reply: '', parentId: null }),
  submitTestimonial: ({ parentName, childClass, classConsent, rating, review }) =>
    resources.testimonials.create({ parentName, childClass: classConsent ? childClass : '', classConsent, rating, review, photo: '', status: 'Pending' })
}
