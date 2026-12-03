import { expect, it } from 'vitest'
import { flightDraft, flightPayload, validateFlight } from '../../lib/flight-contract'

const lookups = { airlines: [{ id: 11 }], aircraft: [{ id: 21, airlineId: 11 }], airports: [{ id: 31 }, { id: 32 }], gates: [{ id: 41, airportId: 31 }, { id: 42, airportId: 32 }] }
const draft = { flightNumber: ' test01 ', airlineId: '11', aircraftId: '21', originAirportId: '31', destinationAirportId: '32', departureGateId: '41', arrivalGateId: '42', scheduledDeparture: '2030-01-01T10:00', scheduledArrival: '2030-01-01T12:00', status: 'SCHEDULED' }
it('serializes numeric ids, UTC dates and exact flight fields', () => {
  expect(validateFlight(draft, lookups)).toEqual({})
  expect(flightPayload(draft)).toEqual({ flightNumber: 'TEST01', airlineId: 11, aircraftId: 21, originAirportId: 31, destinationAirportId: 32, departureGateId: 41, arrivalGateId: 42, scheduledDeparture: '2030-01-01T10:00:00.000Z', scheduledArrival: '2030-01-01T12:00:00.000Z', status: 'SCHEDULED' })
})
it('allows unassigned gates and preserves timestamp precision on edit', () => {
  const values = { ...flightPayload(draft), scheduledDeparture: '2030-01-01T10:00:32.456Z', departureGateId: null, arrivalGateId: null }
  expect(flightPayload(flightDraft(values))).toEqual(values)
})
it.each([
  ['destinationAirportId', { destinationAirportId: '31' }],
  ['scheduledArrival', { scheduledArrival: '2030-01-01T09:00' }],
  ['scheduledDeparture', { scheduledDeparture: '2030-02-30T10:00' }],
  ['aircraftId', { airlineId: '99' }],
  ['departureGateId', { departureGateId: '42' }],
  ['arrivalGateId', { arrivalGateId: '41' }],
  ['status', { status: 'UNKNOWN' }],
  ['flightNumber', { flightNumber: '' }],
])('rejects invalid %s before sending', (key, patch) => {
  expect(validateFlight({ ...draft, ...patch }, lookups)[key]).toBeTruthy()
})
