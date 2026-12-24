/**
 * Every call to the ASP.NET Core API goes through here.
 * The browser calls /api on this website, which passes it on to the API (server/routes/api).
 * While a page is made on the server, the API is called directly.
 */
export class ApiError extends Error {
  constructor(message, status = 400, fields = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

const OFFLINE = 'The school system is not answering. Please try again in a moment.'
let signedOut = () => {}
/** What to do when the login is no longer valid. Set once by plugins/session.client.js. */
export const onSignedOut = (action) => { signedOut = action }

function address(path, query = {}) {
  const base = import.meta.server ? process.env.NUXT_API_URL || 'http://localhost:5080' : ''
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    for (const one of [].concat(value)) if (one !== '' && one !== null && one !== undefined) params.append(key, one)
  }
  return `${base}/api${path}${params.size ? `?${params}` : ''}`
}

async function request(method, path, { query, body } = {}) {
  const form = typeof FormData !== 'undefined' && body instanceof FormData
  let response
  try {
    response = await fetch(address(path, query), {
      method,
      headers: body && !form ? { 'content-type': 'application/json' } : {},
      body: form ? body : body && JSON.stringify(body),
      signal: AbortSignal.timeout(import.meta.server ? 10000 : 60000)
    })
  } catch { throw new ApiError(OFFLINE, 503) }
  const text = await response.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { /* not from the API: handled as a failure below */ }
  if (response.ok) return data
  if (response.status === 401 && path !== '/auth/login') signedOut()
  throw new ApiError(data?.message || OFFLINE, response.status, data?.fields || null)
}

export const http = {
  get: (path, query) => request('GET', path, { query }),
  post: (path, body) => request('POST', path, { body }),
  put: (path, body) => request('PUT', path, { body })
}

/** For pages about one thing: null when it does not exist. */
export const orNull = promise => promise.catch((error) => { if (error.status === 404) return null; throw error })
