import { expect, it } from 'vitest'
import { createManagementPreviewStore } from './management-preview-store'

const snapshot = () => ({
  airports: [{ id: 1, iataCode: 'YYZ', name: 'Toronto', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' }, { id: 2, iataCode: 'DXB', name: 'Dubai', city: 'Dubai', country: 'UAE', timezone: 'Asia/Dubai' }],
  airlines: [{ id: 1, iataCode: 'AC', name: 'Air Canada', country: 'Canada' }],
  aircraft: [{ id: 1, registrationNumber: 'C-TEST', manufacturer: 'Boeing', model: '737', capacity: 180, airlineId: 1, airlineName: 'Air Canada' }],
  gates: [{ id: 1, gateNumber: 'A1', terminal: '1', airportId: 1, airportCode: 'YYZ' }], flights: [],
})
const flight = { flightNumber: 'TEST1', airlineId: 1, aircraftId: 1, originAirportId: 1, destinationAirportId: 2, departureGateId: 1, arrivalGateId: null, scheduledDeparture: '2030-01-01T09:00:00Z', scheduledArrival: '2030-01-01T12:00:00Z', status: 'SCHEDULED' }
it('shares local records between pages and derives current relationship labels without mutating the snapshot', async () => {
  const source = snapshot(), changes = []
  const api = createManagementPreviewStore(source, data => changes.push(data))
  const airline = await api.airlines.create({ name: 'Preview Air', iataCode: 'ZZ', country: 'Canada' })
  const plane = await api.aircraft.create({ registrationNumber: 'C-NEW', manufacturer: 'Airbus', model: 'A320', capacity: 160, airlineId: airline.id })
  await api.airlines.update(airline.id, { ...airline, name: 'Renamed Air' })
  expect((await api.aircraft.list()).find(row => row.id === plane.id).airlineName).toBe('Renamed Air')
  await expect(api.airlines.remove(airline.id)).rejects.toMatchObject({ status: 409 })
  await api.aircraft.remove(plane.id); await api.airlines.remove(airline.id)
  expect(source).toEqual(snapshot()); expect(changes).toHaveLength(5)
})
it('validates flight relationships, prevents referenced deletion, and supports flight CRUD', async () => {
  const api = createManagementPreviewStore(snapshot())
  const saved = await api.flights.create(flight)
  expect(saved).toMatchObject({ originAirportCode: 'YYZ', destinationAirportCode: 'DXB', airlineName: 'Air Canada', aircraftModel: '737' })
  for (const [resource, id] of [['airports', 1], ['airlines', 1], ['aircraft', 1], ['gates', 1]]) await expect(api[resource].remove(id)).rejects.toMatchObject({ status: 409 })
  await expect(api.flights.create({ ...flight, flightNumber: 'BAD', arrivalGateId: 1 })).rejects.toMatchObject({ status: 400, errors: { arrivalGateId: expect.any(String) } })
  await expect(api.flights.create(flight)).rejects.toMatchObject({ status: 409 })
  await api.flights.update(saved.id, { ...flight, status: 'DELAYED' })
  expect((await api.flights.list())[0].status).toBe('DELAYED')
  await api.flights.remove(saved.id); await api.gates.remove(1)
  expect(await api.flights.list()).toEqual([])
})
it('keeps missing collections unavailable and blocks deletion when references cannot be checked', async () => {
  const api = createManagementPreviewStore({ ...snapshot(), aircraft: null })
  expect(api.aircraft).toBeNull()
  await expect(api.airlines.remove(1)).rejects.toMatchObject({ status: 409 })
})
it('rejects duplicate airline and gate codes and invalid capacities', async () => {
  const api = createManagementPreviewStore(snapshot())
  await expect(api.airlines.create({ name: 'Duplicate', iataCode: 'ac', country: 'Canada' })).rejects.toMatchObject({ status: 409 })
  await expect(api.gates.create({ gateNumber: 'A1', terminal: '1', airportId: 1 })).rejects.toMatchObject({ status: 409 })
  await expect(api.aircraft.create({ registrationNumber: 'C-NEW', manufacturer: 'A', model: 'B', capacity: -1, airlineId: 1 })).rejects.toMatchObject({ status: 400 })
})
