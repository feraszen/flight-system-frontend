import { afterEach, expect, it, vi } from 'vitest'
import { authenticatedFetch, getSession, signIn, signOut } from './admin-session'

const token = 'fixture-token'
afterEach(() => { signOut(); vi.useRealTimers(); vi.unstubAllGlobals() })
function mockLogin(expiresIn = 900) {
  return vi.fn().mockResolvedValue(new Response(JSON.stringify({ accessToken: token, tokenType: 'Bearer', expiresIn }), { status: 200 }))
}
it('keeps the session in memory and sends bearer only on writes to the configured API', async () => {
  const fetcher = mockLogin(); vi.stubGlobal('fetch', fetcher)
  await signIn('/api', 'admin', 'fixture-password')
  expect(getSession().username).toBe('admin')
  expect(fetcher.mock.calls[0][0]).toMatch(/\/api\/auth\/login$/)
  expect(fetcher.mock.calls[0][1]).toMatchObject({ redirect: 'error', credentials: 'omit' })
  await authenticatedFetch('/api/airports', { method: 'POST', headers: { Accept: 'application/json' } })
  expect(fetcher.mock.calls[1][1].headers.get('Authorization')).toBe(`Bearer ${token}`)
  await authenticatedFetch('/api/airports', { method: 'GET' })
  expect(fetcher.mock.calls[2][1].headers.has('Authorization')).toBe(false)
  expect(localStorage.length).toBe(0); expect(sessionStorage.length).toBe(0)
})
it('blocks unauthenticated writes without transmitting them', async () => {
  const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher)
  await expect(authenticatedFetch('/api/gates/1', { method: 'DELETE' })).rejects.toThrow(/Sign in/)
  expect(fetcher).not.toHaveBeenCalled()
})
it('refuses another host or an API prefix lookalike', async () => {
  const fetcher = mockLogin(); vi.stubGlobal('fetch', fetcher)
  await signIn('/api', 'admin', 'fixture-password')
  for (const url of ['https://other.example/api/airports', '/api-other/airports']) {
    await expect(authenticatedFetch(url, { method: 'POST' })).rejects.toThrow(/configured API/)
  }
  expect(fetcher).toHaveBeenCalledTimes(1)
})
it('expires locally and clears on logout', async () => {
  vi.useFakeTimers(); vi.stubGlobal('fetch', mockLogin(1))
  await signIn('/api', 'admin', 'fixture-password')
  vi.advanceTimersByTime(1001)
  expect(getSession()).toBeNull()
  await expect(authenticatedFetch('/api/flights/1', { method: 'PUT' })).rejects.toThrow(/Sign in/)
})
it('clears session on an empty 401 and retains it on 403', async () => {
  const fetcher = mockLogin(); vi.stubGlobal('fetch', fetcher)
  await signIn('/api', 'admin', 'fixture-password')
  fetcher.mockResolvedValueOnce(new Response(null, { status: 403 }))
  await authenticatedFetch('/api/flights/1', { method: 'DELETE' })
  expect(getSession()).not.toBeNull()
  fetcher.mockResolvedValueOnce(new Response(null, { status: 401 }))
  await authenticatedFetch('/api/flights/1', { method: 'DELETE' })
  expect(getSession()).toBeNull()
})
it.each([401, 403, 503])('reports login failure %s without exposing response details', async status => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('internal secret', { status })))
  await expect(signIn('/api', 'admin', 'fixture-password')).rejects.toThrow(/credentials|permission|configured/)
  expect(getSession()).toBeNull()
})
it('rejects malformed tokens and non-HTTPS remote login before sending credentials', async () => {
  const fetcher = mockLogin(); vi.stubGlobal('fetch', fetcher)
  await expect(signIn('http://remote.example/api', 'admin', 'fixture-password')).rejects.toThrow(/HTTPS/)
  expect(fetcher).not.toHaveBeenCalled()
  fetcher.mockResolvedValueOnce(new Response(JSON.stringify({ accessToken: '', tokenType: 'Bearer', expiresIn: 900 })))
  await expect(signIn('/api', 'admin', 'fixture-password')).rejects.toThrow(/response/)
})
it('does not restore a session when a pending login completes after logout', async () => {
  let resolve
  vi.stubGlobal('fetch', vi.fn(() => new Promise(done => { resolve = done })))
  const pending = signIn('/api', 'admin', 'fixture-password')
  signOut()
  resolve(new Response(JSON.stringify({ accessToken: token, tokenType: 'Bearer', expiresIn: 900 })))
  await pending
  expect(getSession()).toBeNull()
})
