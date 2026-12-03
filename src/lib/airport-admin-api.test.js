import { describe, expect, it, vi } from 'vitest'
import { createAirportAdminApi } from './airport-admin-api'

const airport = { id: 1, name: 'Pearson', iataCode: 'YYZ', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' }
describe('final-contract airport client', () => {
  it('loads contract records and sends abort signals', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify([airport])))
    const signal = new AbortController().signal
    expect(await createAirportAdminApi('/final-api/', fetcher).list(signal)).toEqual([airport])
    expect(fetcher).toHaveBeenCalledWith('/final-api/airports', expect.objectContaining({ signal }))
  })
  it('creates and replaces using exact writable fields without id', async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify(airport), { status: 201 })))
    const api = createAirportAdminApi('/api', fetcher)
    await api.create(airport)
    await api.update(1, airport)
    const expected = { ...airport }; delete expected.id
    expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual(expected)
    expect(fetcher.mock.calls[1]).toEqual(['/api/airports/1', expect.objectContaining({ method: 'PUT' })])
  })
  it('handles 204 without JSON and rejects invalid ids before sending', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    const api = createAirportAdminApi('/api', fetcher)
    await api.remove(1)
    await expect(api.remove('../2')).rejects.toThrow('Invalid airport ID')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
  it('preserves field errors and conflict status', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Referenced airport', errors: { iataCode: 'Already used' } }), { status: 409 }))
    await expect(createAirportAdminApi('/api', fetcher).create(airport)).rejects.toMatchObject({ status: 409, message: 'Referenced airport', errors: { iataCode: 'Already used' } })
  })
  it('rejects legacy records and non-JSON errors clearly', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify([{ id: 1, name: 'Legacy', code: 'YYZ' }]))).mockResolvedValueOnce(new Response('proxy unavailable', { status: 502 }))
    const api = createAirportAdminApi('/api', fetcher)
    await expect(api.list()).rejects.toThrow('Unexpected airport response')
    await expect(api.list()).rejects.toThrow('Airport request failed (502)')
  })
})
