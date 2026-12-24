/** Demo authentication for Phase 1. Phase 3 replaces it with JWT endpoints under /api/auth. */
import { store, ApiError } from './mock/store.js'
import { resources } from './resources.js'

async function digest(text) {
  if (!globalThis.crypto?.subtle) throw new ApiError('Creating an account needs a secure page. Open the site on https or localhost.', 400)
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return 'sha256:' + [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('')
}
const hash = (email, password) => digest(`${email.trim().toLowerCase()}|${password}`)
const check = async (account, password) => account.password.startsWith('sha256:') ? account.password === await hash(account.email, password) : account.password === password
export const toSession = ({ id, name, email, role, parentId }) => ({ id, name, email, role, parentId })

export const authApi = {
  async login(email, password) {
    const account = await store.credentials(email)
    if (!account || !(await check(account, password))) throw new ApiError('That email and password do not match. Please try again.', 401)
    if (account.status !== 'Active') throw new ApiError('This account is inactive. Please contact the school office.', 403)
    return toSession(account)
  },
  /** Teachers and administrators create every parent login. There is no public registration. */
  async createParent({ password, ...data }) {
    if (await store.credentials(data.email)) throw new ApiError('A login with this email already exists.', 409, { email: 'Already in use' })
    const hashed = await hash(data.email, password)
    const parent = await resources.parents.create(data)
    await resources.accounts.create({ name: data.name, email: data.email, role: 'Parent', password: hashed, parentId: parent.id, status: data.status })
    return parent
  },
  hasLogin: async parentId => !!await store.find('accounts', item => item.parentId === Number(parentId)),
  /** Keeps the login in step with the parent record. A password is only changed when one is typed. */
  async updateParent(id, { password, ...data }) {
    const parent = await resources.parents.update(id, data)
    const account = await store.find('accounts', item => item.parentId === parent.id)
    const change = { name: parent.name, status: parent.status, ...(password && { password: await hash(parent.email, password) }) }
    if (account) await resources.accounts.update(account.id, change)
    else if (password) await resources.accounts.create({ ...change, email: parent.email, role: 'Parent', parentId: parent.id })
    return parent
  },
  /** Staff logins are managed by administrators only. A password is only changed when one is typed. */
  async updateStaff(id, { password, name, role, status }) {
    const account = await resources.accounts.get(id)
    return resources.accounts.update(id, { name, role, status, ...(password && { password: await hash(account.email, password) }) })
  },
  async createStaff({ password, ...data }) {
    if (await store.credentials(data.email)) throw new ApiError('An account with this email already exists.', 409, { email: 'Already in use' })
    return resources.accounts.create({ ...data, parentId: null, password: await hash(data.email, password) })
  },
  async changePassword(email, current, next) {
    const account = await store.credentials(email)
    if (!account || !(await check(account, current))) throw new ApiError('Your current password is not correct.', 400, { current: 'Not correct' })
    await resources.accounts.update(account.id, { password: await hash(email, next) })
  }
}
