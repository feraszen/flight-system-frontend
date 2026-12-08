import { airportFields } from '../../lib/airport-admin-api'
import { airlineFields } from '../../lib/airline-admin-api'
import { aircraftFields } from '../../lib/aircraft-admin-api'
import { gateFields } from '../../lib/gate-admin-api'
import { flightKeys, flightDraft, validateFlight } from '../../lib/flight-contract'

const fields = { airports: airportFields, airlines: airlineFields, aircraft: aircraftFields, gates: gateFields, flights: flightKeys }
const dependencies = { airports: ['gates', 'flights'], airlines: ['aircraft', 'flights'], aircraft: ['flights'], gates: ['flights'], flights: [] }
const problem = (message, status, errors = {}) => Object.assign(new Error(message), { status, errors })

// Deliberately contains no fetch/write client. All five adapters share one local snapshot.
export function createManagementPreviewStore(initial, onChange = () => {}) {
  const data = structuredClone(initial)
  function related(resource, id) { return data[resource]?.find(row => row.id === id) }
  function decorate(resource, row) {
    const result = { ...row }
    if (resource === 'aircraft') result.airlineName = related('airlines', row.airlineId)?.name ?? row.airlineName
    if (resource === 'gates') result.airportCode = related('airports', row.airportId)?.iataCode ?? row.airportCode
    if (resource === 'flights') Object.assign(result, {
      airlineName: related('airlines', row.airlineId)?.name ?? row.airlineName,
      aircraftModel: related('aircraft', row.aircraftId)?.model ?? row.aircraftModel,
      originAirportCode: related('airports', row.originAirportId)?.iataCode ?? row.originAirportCode,
      destinationAirportCode: related('airports', row.destinationAirportId)?.iataCode ?? row.destinationAirportCode,
    })
    return result
  }
  const snapshot = () => Object.fromEntries(Object.keys(fields).map(key => [key, data[key]?.map(row => decorate(key, row)) ?? null]))
  function values(resource, input, id) {
    const result = Object.fromEntries(fields[resource].map(key => [key, typeof input[key] === 'string' ? input[key].trim() : input[key]]))
    const codeKey = { airports: 'iataCode', airlines: 'iataCode', aircraft: 'registrationNumber', gates: 'gateNumber', flights: 'flightNumber' }[resource]
    result[codeKey] = String(result[codeKey] ?? '').toUpperCase()
    const errors = {}
    if (resource === 'flights') Object.assign(errors, validateFlight(flightDraft(result), Object.fromEntries(['airports', 'airlines', 'aircraft', 'gates'].map(key => [key, data[key] ?? []]))))
    else {
      for (const key of fields[resource]) if (result[key] === undefined || result[key] === null || String(result[key]).trim() === '' || String(result[key]).length > 255) errors[key] = 'Complete this field (maximum 255 characters).'
      const codePattern = resource === 'airports' ? /^[A-Z]{3}$/ : resource === 'airlines' ? /^[A-Z0-9]{2}$/ : null
      if (codePattern && !codePattern.test(result[codeKey])) errors[codeKey] = resource === 'airports' ? 'Use three letters.' : 'Use two letters or digits.'
      if (resource === 'airports') {
        try { new Intl.DateTimeFormat('en', { timeZone: result.timezone }) } catch { errors.timezone = 'Enter a valid IANA time zone.' }
      }
      if (resource === 'aircraft') {
        if (!Number.isInteger(result.capacity) || result.capacity <= 0) errors.capacity = 'Capacity must be a positive whole number.'
        if (!related('airlines', result.airlineId)) errors.airlineId = 'Choose an available airline.'
      }
      if (resource === 'gates' && !related('airports', result.airportId)) errors.airportId = 'Choose an available airport.'
    }
    if (Object.keys(errors).length) throw problem('Review the preview record fields.', 400, errors)
    const duplicate = data[resource].some(row => row.id !== id && String(row[codeKey]).toUpperCase() === result[codeKey] &&
      (resource !== 'gates' || row.airportId === result.airportId && row.terminal === result.terminal) &&
      (resource !== 'flights' || Date.parse(row.scheduledDeparture) === Date.parse(result.scheduledDeparture)))
    if (duplicate) throw problem('This value already exists in the preview.', 409, { [codeKey]: 'This value is already in use.' })
    return result
  }
  function isReferenced(resource, id) {
    if (dependencies[resource].some(key => !data[key])) return true
    const used = (key, names) => data[key]?.some(row => names.some(name => row[name] === id))
    if (resource === 'airports') return used('gates', ['airportId']) || used('flights', ['originAirportId', 'destinationAirportId'])
    if (resource === 'airlines') return used('aircraft', ['airlineId']) || used('flights', ['airlineId'])
    if (resource === 'aircraft') return used('flights', ['aircraftId'])
    if (resource === 'gates') return used('flights', ['departureGateId', 'arrivalGateId'])
    return false
  }
  return Object.fromEntries(Object.keys(fields).map(resource => [resource, !data[resource] ? null : {
    list: async () => structuredClone(snapshot()[resource]),
    create: async input => {
      const row = { ...values(resource, input), id: Math.max(0, ...data[resource].map(item => item.id)) + 1 }
      data[resource].push(row); onChange(snapshot()); return decorate(resource, row)
    },
    update: async (id, input) => {
      if (!related(resource, id)) throw problem('Preview record not found.', 404)
      const row = { ...values(resource, input, id), id }
      data[resource] = data[resource].map(item => item.id === id ? row : item)
      onChange(snapshot()); return decorate(resource, row)
    },
    remove: async id => {
      if (!related(resource, id)) throw problem('Preview record not found.', 404)
      if (isReferenced(resource, id)) throw problem('This record is referenced by another preview record, or its references could not be verified. Update related preview records first.', 409)
      data[resource] = data[resource].filter(row => row.id !== id); onChange(snapshot())
    },
  }]))
}
