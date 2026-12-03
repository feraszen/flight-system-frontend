import { describe, expect, it, vi } from 'vitest'
import { createApiClient } from './api'

describe('airport API boundary', () => {
  it('uses the configured root and forwards cancellation', async () => {
    const records = [{ id: 1, code: 'YYZ', name: 'Toronto Pearson' }]
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(records)))
    const signal = new AbortController().signal
    await expect(createApiClient('https://example.com/api/', fetcher).listAirports(signal)).resolves.toEqual(records)
    expect(fetcher).toHaveBeenCalledWith('https://example.com/api/airports', {
      headers: { Accept: 'application/json' }, signal,
    })
  })

  it('accepts an empty list', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('[]'))
    await expect(createApiClient('/api', fetcher).listAirports()).resolves.toEqual([])
  })

  it('rejects HTTP failures instead of showing them as an empty airport list', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('Unavailable', { status: 503 }))
    await expect(createApiClient('/api', fetcher).listAirports()).rejects.toThrow('(503)')
  })

  it.each([
    { content: [] }, [null], [{ id: 1, name: 'Toronto' }],
    [{ id: 0, code: 'YYZ', name: 'Toronto' }], [{ id: 1, code: ' ', name: 'Toronto' }],
  ])('rejects an incompatible response: %j', async (records) => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(records)))
    await expect(createApiClient('/api', fetcher).listAirports()).rejects.toThrow('Unexpected airport response')
  })

  it('rejects malformed JSON', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('<html>Proxy error</html>'))
    await expect(createApiClient('/api', fetcher).listAirports()).rejects.toThrow()
  })

  it('propagates cancellation without retrying a request', async () => {
    const error = new DOMException('Aborted', 'AbortError')
    const fetcher = vi.fn().mockRejectedValue(error)
    await expect(createApiClient('/api', fetcher).listAirports()).rejects.toBe(error)
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
})
