import { describe, expect, it, vi } from 'vitest'
import { createAircraftAdminApi } from './aircraft-admin-api'

const aircraft = { id: 12, registrationNumber: 'DEMO-001', manufacturer: 'Airbus', model: 'A320', capacity: 150, airlineId: 42, airlineName: 'Air Canada' }
describe('aircraft contract boundary', () => {
  it('reads numeric relationships and sends cancellation signals', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify([aircraft])))
    const signal = new AbortController().signal
    expect(await createAircraftAdminApi('/api/', fetcher).list(signal)).toEqual([aircraft])
    expect(fetcher).toHaveBeenCalledWith('/api/aircraft', expect.objectContaining({ signal }))
  })
  it('writes only request fields using returned ids', async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify(aircraft), { status: 201 })))
    const api = createAircraftAdminApi('/api', fetcher)
    await api.create(aircraft); await api.update(12, aircraft)
    expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual({ registrationNumber: 'DEMO-001', manufacturer: 'Airbus', model: 'A320', capacity: 150, airlineId: 42 })
    expect(fetcher.mock.calls[1][0]).toBe('/api/aircraft/12')
    expect(fetcher.mock.calls[1][1].method).toBe('PUT')
  })
  it('deletes 204 without parsing and rejects unsafe ids', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    const api = createAircraftAdminApi('/api', fetcher)
    await api.remove(12)
    await expect(api.remove('12/other')).rejects.toThrow('Invalid aircraft ID')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
  it.each([{ ...aircraft, capacity: '150' }, { ...aircraft, airlineId: null }, { ...aircraft, registrationNumber: '' }])('rejects incompatible response shapes', async row => {
    const api = createAircraftAdminApi('/api', vi.fn().mockResolvedValue(new Response(JSON.stringify([row]))))
    await expect(api.list()).rejects.toThrow('Unexpected aircraft response')
  })
  it('keeps conflict fields for invalid reassignment', async () => {
    const api = createAircraftAdminApi('/api', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Aircraft used by a flight', errors: { airlineId: 'Cannot reassign' } }), { status: 409 })))
    await expect(api.update(12, aircraft)).rejects.toMatchObject({ status: 409, errors: { airlineId: 'Cannot reassign' } })
  })
})
