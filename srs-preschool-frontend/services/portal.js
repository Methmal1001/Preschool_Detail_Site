/** Parent portal data. The API limits every answer to the signed-in parent and their own children. */
import { http } from './http.js'

export const portalApi = {
  profile: () => http.get('/portal/profile'),
  updateProfile: ({ name, phone, address, photoConsent }) => http.put('/portal/profile', { name, phone, address, photoConsent }),
  /** The children that staff linked to this parent, with their class and teacher. */
  children: () => http.get('/portal/children'),
  /** Sections made for the parents' home, for the classes of this parent's children. */
  sections: () => http.get('/portal/sections'),
  /** Everything for the home calendar: announcements, events, class dates and daily updates. */
  calendar: (from, to) => http.get('/portal/calendar', { from, to }),
  applications: () => http.get('/portal/applications'),
  notifications: () => http.get('/portal/notifications'),
  markRead: id => http.post(`/portal/notifications/${id}/read`),
  updates: () => http.get('/portal/updates'),
  attendance: childId => http.get(`/portal/children/${childId}/attendance`),
  investments: childId => http.get(`/portal/children/${childId}/investments`),
  messages: () => http.get('/portal/messages'),
  sendMessage: ({ subject, message }) => http.post('/portal/messages', { subject, message })
}
