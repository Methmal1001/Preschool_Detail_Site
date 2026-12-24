/** In-browser data store for Phase 1. Changes are kept in localStorage; the server only ever sees seed data. */
import { buildSeed } from './seed.js'

const PREFIX = 'srs-demo-v3:'
let db = null
let dbDay = ''

export class ApiError extends Error {
  constructor(message, status = 400, fields = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

function getDb() {
  const today = new Date().toISOString().slice(0, 10)
  if (db && (import.meta.client || dbDay === today)) return db
  db = buildSeed()
  dbDay = today
  if (import.meta.client) {
    for (const name of Object.keys(db)) {
      try {
        const saved = localStorage.getItem(PREFIX + name)
        if (saved) db[name] = JSON.parse(saved)
      } catch { /* unreadable entry: fall back to seed data */ }
    }
  }
  return db
}

const clone = value => JSON.parse(JSON.stringify(value))
const pause = () => import.meta.client ? new Promise(resolve => setTimeout(resolve, 90)) : Promise.resolve()

/** Passwords never leave the store. */
function safe(record) {
  const { password, ...rest } = clone(record)
  return rest
}

function save(name, next) {
  const previous = db[name]
  db[name] = next
  if (!import.meta.client) return
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(next))
  } catch {
    db[name] = previous
    throw new ApiError('This browser’s demo storage is full. Use a smaller image, or reset the demo data in System settings.', 507)
  }
}

function matches(record, filters) {
  return Object.entries(filters).every(([key, wanted]) => {
    if (wanted === '' || wanted === null || wanted === undefined) return true
    if (key === 'from') return record.date >= wanted
    if (key === 'before') return record.date < wanted
    if (Array.isArray(wanted)) return wanted.includes(record[key])
    return String(record[key]) === String(wanted)
  })
}

export const store = {
  async list(name, { page = 1, pageSize = 10, search = '', searchFields = [], sort = '-createdAt', filters = {} } = {}) {
    await pause()
    const term = search.trim().toLowerCase()
    let rows = getDb()[name].filter(row => matches(row, filters))
    if (term) rows = rows.filter(row => searchFields.some(field => String(row[field] ?? '').toLowerCase().includes(term)))
    const descending = sort.startsWith('-')
    const field = sort.replace('-', '')
    rows = [...rows].sort((a, b) => {
      const x = a[field] ?? ''
      const y = b[field] ?? ''
      const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))
      return descending ? -order : order
    })
    const total = rows.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const current = Math.min(Math.max(1, page), totalPages)
    return { items: rows.slice((current - 1) * pageSize, current * pageSize).map(safe), total, page: current, pageSize, totalPages }
  },
  async get(name, id) {
    await pause()
    const row = getDb()[name].find(item => String(item.id) === String(id))
    if (!row) throw new ApiError('This record no longer exists.', 404)
    return safe(row)
  },
  async find(name, predicate) {
    await pause()
    const row = getDb()[name].find(predicate)
    return row ? safe(row) : null
  },
  async create(name, data) {
    await pause()
    const rows = getDb()[name]
    const record = { ...clone(data), id: rows.reduce((max, row) => Math.max(max, row.id), 0) + 1, createdAt: new Date().toISOString() }
    save(name, [record, ...rows])
    return safe(record)
  },
  async update(name, id, changes) {
    await pause()
    const rows = getDb()[name]
    const current = rows.find(row => String(row.id) === String(id))
    if (!current) throw new ApiError('This record no longer exists.', 404)
    const record = { ...current, ...clone(changes), id: current.id, updatedAt: new Date().toISOString() }
    save(name, rows.map(row => row === current ? record : row))
    return safe(record)
  },
  async remove(name, id) {
    await pause()
    const rows = getDb()[name]
    if (!rows.some(row => String(row.id) === String(id))) throw new ApiError('This record no longer exists.', 404)
    save(name, rows.filter(row => String(row.id) !== String(id)))
  },
  async getDocument(name) {
    await pause()
    return clone(getDb()[name])
  },
  async saveDocument(name, data) {
    await pause()
    getDb()
    save(name, { ...db[name], ...clone(data) })
    return clone(db[name])
  },
  /** Adds records, or updates the ones that already match on every key field. */
  async upsertMany(name, keys, records) {
    await pause()
    const rows = [...getDb()[name]]
    let nextId = rows.reduce((max, row) => Math.max(max, row.id), 0) + 1
    for (const record of clone(records)) {
      const index = rows.findIndex(row => keys.every(key => String(row[key]) === String(record[key])))
      if (index >= 0) rows[index] = { ...rows[index], ...record, updatedAt: new Date().toISOString() }
      else rows.push({ ...record, id: nextId++, createdAt: new Date().toISOString() })
    }
    save(name, rows)
  },
  async removeWhere(name, test) {
    await pause()
    const rows = getDb()[name]
    const kept = rows.filter(row => !test(row))
    if (kept.length !== rows.length) save(name, kept)
  },
  /** Only the auth service may read credentials. */
  async credentials(email) {
    await pause()
    return getDb().accounts.find(account => account.email.toLowerCase() === email.trim().toLowerCase()) || null
  },
  reset() {
    Object.keys(localStorage).filter(key => key.startsWith(PREFIX)).forEach(key => localStorage.removeItem(key))
    db = null
  }
}
