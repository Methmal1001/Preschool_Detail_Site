/** Forms on the website for signed-in parents. */
import { http } from './http.js'

export const siteApi = {
  sendMessage: form => http.post('/submissions/message', form),
  /** Shown on the website after staff approve it. */
  submitTestimonial: form => http.post('/submissions/testimonial', form)
}
