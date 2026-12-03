import { describe, expect, it, vi } from 'vitest'
import { createAirlineAdminApi } from './airline-admin-api'

const airline = { id: 1, name: 'Air Canada', iataCode: 'AC', country: 'Canada' }
describe('final-contract airline client', () => {
  it('loads contract records and sends abort signals', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify([airline])))
    const signal = new AbortController().signal
    expect(await createAirlineAdminApi('/final-api/', fetcher).list(signal)).toEqual([airline])
    expect(fetcher).toHaveBeenCalledWith('/final-api/airlines', expect.objectContaining({ signal }))
  })
  it('creates and replaces using exact writable fields without id', async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify(airline), { status: 201 })))
    const api = createAirlineAdminApi('/api', fetcher)
    await api.create(airline)
    await api.update(1, airline)
    const expected = { ...airline }; delete expected.id
    expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual(expected)
    expect(fetcher.mock.calls[1]).toEqual(['/api/airlines/1', expect.objectContaining({ method: 'PUT' })])
  })
  it('handles 204 without JSON and rejects invalid ids before sending', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    const api = createAirlineAdminApi('/api', fetcher)
    await api.remove(1)
    await expect(api.remove('../2')).rejects.toThrow('Invalid airline ID')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
  it('preserves field errors and conflict status', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Referenced airline', errors: { iataCode: 'Already used' } }), { status: 409 }))
    await expect(createAirlineAdminApi('/api', fetcher).create(airline)).rejects.toMatchObject({ status: 409, message: 'Referenced airline', errors: { iataCode: 'Already used' } })
  })
  it('rejects legacy records and non-JSON errors clearly', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify([{ id: 1, name: 'Legacy', code: 'AC' }]))).mockResolvedValueOnce(new Response('proxy unavailable', { status: 502 }))
    const api = createAirlineAdminApi('/api', fetcher)
    await expect(api.list()).rejects.toThrow('Unexpected airline response')
    await expect(api.list()).rejects.toThrow('Airline request failed (502)')
  })
})
