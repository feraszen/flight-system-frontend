// Deliberately memory-only: reload, logout or expiry requires a fresh login.
let session = null, timer, generation = 0
const listeners = new Set()
export const getSession = () => session
export function subscribeSession(listener) { listeners.add(listener); return () => listeners.delete(listener) }
function notify() { for (const listener of listeners) listener() }
export function signOut() { generation++; clearTimeout(timer); session = null; notify() }

function apiRoot(base) {
  const url = new URL(base, window.location.origin)
  if (url.username || url.password || url.search || url.hash || !['https:', 'http:'].includes(url.protocol)) throw new Error('Invalid administration API URL.')
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw new Error('Administration login requires HTTPS outside localhost.')
  return url.href.replace(/\/+$/, '')
}
export async function signIn(base, username, password) {
  const root = apiRoot(base), attempt = ++generation
  const response = await globalThis.fetch(`${root}/auth/login`, {
    method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!response.ok) throw new Error(response.status === 401 ? 'Invalid administrator credentials.' : response.status === 503 ? 'Administrator login is not configured on the API.' : response.status === 403 ? 'Administrator permission denied.' : 'Unable to sign in. Check the API connection and try again.')
  const body = await response.json().catch(() => null)
  if (!body || typeof body.accessToken !== 'string' || !body.accessToken || /\s/.test(body.accessToken) || body.tokenType !== 'Bearer' || !Number.isInteger(body.expiresIn) || body.expiresIn <= 0 || body.expiresIn > 900) throw new Error('Unexpected login response. Check the API contract.')
  if (attempt !== generation) return
  clearTimeout(timer)
  session = { token: body.accessToken, root, username, expiresAt: Date.now() + body.expiresIn * 1000 }
  timer = setTimeout(signOut, body.expiresIn * 1000)
  notify()
}
export async function authenticatedFetch(url, options = {}) {
  const current = session, headers = new Headers(options.headers)
  headers.delete('Authorization')
  const write = !['GET', 'HEAD', 'OPTIONS'].includes((options.method || 'GET').toUpperCase())
  if (write) {
    if (!current || current.expiresAt <= Date.now()) { signOut(); throw new Error('Sign in to change administration records.') }
    const target = new URL(url, window.location.origin).href
    if (!target.startsWith(`${current.root}/`)) throw new Error('Administration writes must use the configured API.')
    headers.set('Authorization', `Bearer ${current.token}`)
  }
  const response = await globalThis.fetch(url, { ...options, headers, credentials: 'omit', redirect: 'error' })
  if (response.status === 401 && current && session === current) signOut()
  return response
}
