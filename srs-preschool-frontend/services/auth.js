/** Signing in, and the logins that staff make for others. The token stays in a cookie that scripts cannot read. */
import { http } from './http.js'
import { resources } from './resources.js'

export const authApi = {
  /** Returns { id, name, email, role, parentId }. */
  login: (email, password) => http.post('/auth/login', { email, password }),
  logout: () => http.post('/auth/logout'),
  changePassword: (current, next) => http.post('/auth/change-password', { current, next }),
  /** Teachers and administrators make every parent login. There is no public registration. */
  saveParent: (id, data) => id ? resources.parents.update(id, data) : resources.parents.create(data),
  hasLogin: async parentId => (await http.get(`/parents/${parentId}/login`)).hasLogin,
  /** Staff logins are managed by administrators only. An empty password keeps the current one. */
  saveStaff: (id, data) => id ? resources.accounts.update(id, data) : resources.accounts.create(data)
}
