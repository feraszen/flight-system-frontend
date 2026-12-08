export const flightStatuses = ['SCHEDULED', 'BOARDING', 'DELAYED', 'DEPARTED', 'ARRIVED', 'CANCELLED']
export const flightFields = [
  { key: 'flightNumber', label: 'Flight number' },
  { key: 'airlineId', label: 'Airline', source: 'airlines' },
  { key: 'aircraftId', label: 'Aircraft', source: 'aircraft' },
  { key: 'originAirportId', label: 'Origin airport', source: 'airports' },
  { key: 'destinationAirportId', label: 'Destination airport', source: 'airports' },
  { key: 'departureGateId', label: 'Departure gate', source: 'gates', optional: true },
  { key: 'arrivalGateId', label: 'Arrival gate', source: 'gates', optional: true },
  { key: 'scheduledDeparture', label: 'Departure (UTC)', type: 'datetime-local' },
  { key: 'scheduledArrival', label: 'Arrival (UTC)', type: 'datetime-local' },
  { key: 'status', label: 'Status', options: flightStatuses },
]
// FlightRequest has ten fields; ids and descriptive response fields are never submitted.
export const flightKeys = flightFields.map(field => field.key)
export function flightDraft(record) {
  return Object.fromEntries(flightFields.map(field => {
    const value = record?.[field.key]
    return [field.key, field.type === 'datetime-local' && value ? new Date(value).toISOString().slice(0, -1) : String(value ?? (field.key === 'status' ? 'SCHEDULED' : ''))]
  }))
}
function utcValue(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(value)) return null
  const date = new Date(`${value}Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 16) === value.slice(0, 16) ? date.toISOString() : null
}
export function flightPayload(draft) {
  return Object.fromEntries(flightFields.map(field => {
    let value = String(draft[field.key] ?? '').trim()
    if (field.source) value = value ? Number(value) : null
    if (field.type === 'datetime-local') value = utcValue(value)
    if (field.key === 'flightNumber') value = value.toUpperCase()
    return [field.key, value]
  }))
}
export function validateFlight(draft, lookups) {
  const values = flightPayload(draft), errors = {}
  for (const field of flightFields) {
    if (!field.optional && (values[field.key] === '' || values[field.key] === null)) errors[field.key] = `${field.label} is required and must be valid.`
    if (field.source && values[field.key] !== null && !lookups[field.source].some(row => row.id === values[field.key])) errors[field.key] = `Choose an available ${field.label.toLowerCase()}.`
  }
  if (!flightStatuses.includes(values.status)) errors.status = 'Choose an available status.'
  if (values.originAirportId && values.originAirportId === values.destinationAirportId) errors.destinationAirportId = 'Origin and destination airports must differ.'
  if (values.scheduledDeparture && values.scheduledArrival && values.scheduledArrival <= values.scheduledDeparture) errors.scheduledArrival = 'Arrival must be after departure (UTC).'
  const aircraft = lookups.aircraft.find(row => row.id === values.aircraftId)
  if (aircraft && aircraft.airlineId !== values.airlineId) errors.aircraftId = 'Aircraft must belong to the selected airline.'
  for (const [key, airport] of [['departureGateId', 'originAirportId'], ['arrivalGateId', 'destinationAirportId']]) {
    const gate = lookups.gates.find(row => row.id === values[key])
    if (gate && gate.airportId !== values[airport]) errors[key] = 'Gate must belong to the selected airport.'
  }
  return errors
}
