import { http } from './http.js'

/** School settings (Super Admin) and website text. */
export const systemApi = {
  saveSettings: data => http.put('/settings', data),
  saveContent: data => http.put('/content', data)
}
