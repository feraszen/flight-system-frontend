import { expect, it, vi } from 'vitest'
import { createFlightAdminApi } from './flight-admin-api'

const flight = { id: 9, flightNumber: 'TEST01', airlineId: 11, aircraftId: 21, originAirportId: 31, destinationAirportId: 32, departureGateId: null, arrivalGateId: null, scheduledDeparture: '2030-01-01T10:00:00Z', scheduledArrival: '2030-01-01T12:00:00Z', status: 'SCHEDULED', airlineName: 'Air Canada', aircraftModel: '737 MAX', originAirportCode: 'YYZ', destinationAirportCode: 'DXB', departureGateNumber: null, arrivalGateNumber: null }
it('reads final flights including null gates', async () => {
  const signal = new AbortController().signal
  const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify([flight])))
  expect(await createFlightAdminApi('/api/', fetcher).list(signal)).toEqual([flight])
  expect(fetcher).toHaveBeenCalledWith('/api/flights', expect.objectContaining({ signal }))
})
it('writes only request DTO fields using actual ids', async () => {
  const fetcher = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify(flight), { status: 201 })))
  const api = createFlightAdminApi('/api', fetcher)
  await api.create(flight); await api.update(9, flight)
  const body = JSON.parse(fetcher.mock.calls[0][1].body)
  expect(body.id).toBeUndefined(); expect(body.airlineName).toBeUndefined()
  expect(Object.keys(body)).toHaveLength(10)
  expect(fetcher.mock.calls[1][0]).toBe('/api/flights/9')
})
it('handles 204 and rejects invalid delete ids', async () => {
  const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  const api = createFlightAdminApi('/api', fetcher)
  await api.remove(9)
  await expect(api.remove('9/other')).rejects.toThrow('Invalid flight ID')
  expect(fetcher).toHaveBeenCalledTimes(1)
})
it('rejects legacy flight shapes', async () => {
  const api = createFlightAdminApi('/api', vi.fn().mockResolvedValue(new Response(JSON.stringify([{ id: 1, departureAirport: {} }]))))
  await expect(api.list()).rejects.toThrow('Unexpected flight response')
})
it('preserves backend field validation', async () => {
  const api = createFlightAdminApi('/api', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Invalid route', errors: { arrivalGateId: 'Wrong airport' } }), { status: 400 })))
  await expect(api.create(flight)).rejects.toMatchObject({ status: 400, errors: { arrivalGateId: 'Wrong airport' } })
})
