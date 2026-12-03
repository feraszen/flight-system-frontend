const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, required: true, ...extra })
export const definitions = {
  airports: { title: 'Airports', singular: 'airport', fields: [field('name', 'Name'), field('code', 'IATA code'), field('city', 'City'), field('country', 'Country'), field('timeZone', 'Time zone')], columns: ['code', 'name', 'city', 'timeZone'] },
  airlines: { title: 'Airlines', singular: 'airline', fields: [field('name', 'Name'), field('code', 'Airline code'), field('country', 'Country')], columns: ['code', 'name', 'country'] },
  aircraft: { title: 'Aircraft', singular: 'aircraft', fields: [field('registration', 'Registration'), field('type', 'Type / model'), field('capacity', 'Passenger capacity', 'number'), field('airlineId', 'Airline', 'select', { ref: 'airlines' })], columns: ['registration', 'type', 'capacity', 'airlineId'] },
  gates: { title: 'Gates', singular: 'gate', fields: [field('code', 'Gate code'), field('airportId', 'Airport', 'select', { ref: 'airports' }), field('terminal', 'Terminal', 'text', { required: false })], columns: ['code', 'airportId', 'terminal'] },
  flights: { title: 'Flights', singular: 'flight', fields: [field('flightNumber', 'Flight number'), field('aircraftId', 'Aircraft', 'select', { ref: 'aircraft' }), field('departureAirportId', 'Departure airport', 'select', { ref: 'airports' }), field('arrivalAirportId', 'Arrival airport', 'select', { ref: 'airports' }), field('departureGateId', 'Departure gate', 'select', { ref: 'gates', required: false }), field('arrivalGateId', 'Arrival gate', 'select', { ref: 'gates', required: false }), field('departureAt', 'Departure (UTC)', 'datetime-local'), field('arrivalAt', 'Arrival (UTC)', 'datetime-local'), field('status', 'Status', 'select', { options: ['Scheduled', 'Boarding', 'Departed', 'Arrived', 'Delayed', 'Cancelled'] })], columns: ['flightNumber', 'departureAirportId', 'arrivalAirportId', 'status'] },
}

const fixtures = {
  airports: [
    { id: 1, code: 'YYZ', name: 'Toronto Pearson International Airport', city: 'Toronto', country: 'Canada', timeZone: 'America/Toronto' },
    { id: 2, code: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'United Arab Emirates', timeZone: 'Asia/Dubai' },
    { id: 3, code: 'FRA', name: 'Frankfurt International Airport', city: 'Frankfurt', country: 'Germany', timeZone: 'Europe/Berlin' },
  ],
  airlines: [
    { id: 1, code: 'AC', name: 'Air Canada', country: 'Canada' },
    { id: 2, code: 'EK', name: 'Emirates', country: 'United Arab Emirates' },
    { id: 3, code: 'LH', name: 'Lufthansa', country: 'Germany' },
  ],
  aircraft: [
    { id: 1, registration: 'DEMO-AC1', type: 'Boeing 737 MAX', capacity: 180, airlineId: 1 },
    { id: 2, registration: 'DEMO-EK1', type: 'Airbus A380', capacity: 500, airlineId: 2 },
    { id: 3, registration: 'DEMO-LH1', type: 'Airbus A350', capacity: 300, airlineId: 3 },
  ],
  gates: [
    { id: 1, code: 'A1', airportId: 1, terminal: '1' },
    { id: 2, code: 'B2', airportId: 2, terminal: '3' },
    { id: 3, code: 'C3', airportId: 3, terminal: '1' },
  ],
  flights: [
    { id: 1, flightNumber: 'DEMO101', aircraftId: 2, departureAirportId: 2, arrivalAirportId: 3, departureGateId: 2, arrivalGateId: 3, departureAt: '2030-01-01T09:00', arrivalAt: '2030-01-01T16:00', status: 'Scheduled' },
    { id: 2, flightNumber: 'DEMO102', aircraftId: 3, departureAirportId: 3, arrivalAirportId: 1, departureGateId: 3, arrivalGateId: 1, departureAt: '2030-01-02T09:00', arrivalAt: '2030-01-02T17:00', status: 'Scheduled' },
    { id: 3, flightNumber: 'DEMO103', aircraftId: 1, departureAirportId: 1, arrivalAirportId: 2, departureGateId: 1, arrivalGateId: 2, departureAt: '2030-01-03T09:00', arrivalAt: '2030-01-03T22:00', status: 'Scheduled' },
  ],
}

export const createPreviewData = () => structuredClone(fixtures)

export function normaliseDraft(entity, draft) {
  return Object.fromEntries(definitions[entity].fields.map(f => {
    let value = String(draft[f.key] ?? '').trim()
    if (['code', 'registration', 'flightNumber'].includes(f.key)) value = value.toUpperCase()
    if (f.ref || f.type === 'number') value = value === '' ? null : Number(value)
    return [f.key, value]
  }))
}

export function recordLabel(entity, row, data) {
  if (entity === 'airports' || entity === 'airlines') return `${row.code} — ${row.name}`
  if (entity === 'aircraft') return `${row.registration} — ${row.type}`
  if (entity === 'gates') return `${data.airports.find(a => a.id === row.airportId)?.code ?? 'Unknown airport'} · ${row.code}`
  return row.flightNumber
}

export function fieldValue(entity, key, row, data) {
  const f = definitions[entity].fields.find(item => item.key === key)
  if (f.ref) {
    const linked = data[f.ref].find(item => item.id === row[key])
    return linked ? recordLabel(f.ref, linked, data) : 'Unassigned'
  }
  return row[key] || '—'
}

export function validateDraft(entity, draft, data, editingId) {
  const values = normaliseDraft(entity, draft), errors = {}
  for (const f of definitions[entity].fields) {
    if (f.required && (values[f.key] === '' || values[f.key] === null)) errors[f.key] = `${f.label} is required.`
    else if (f.ref && values[f.key] !== null && !data[f.ref].some(r => r.id === values[f.key])) errors[f.key] = `Choose an available ${f.label.toLowerCase()}.`
    else if (f.options && !f.options.includes(values[f.key])) errors[f.key] = 'Choose an available status.'
  }
  if (entity === 'aircraft' && (!Number.isInteger(values.capacity) || values.capacity <= 0)) errors.capacity = 'Capacity must be a positive whole number.'
  if (entity === 'airports' && values.timeZone) {
    try { new Intl.DateTimeFormat('en', { timeZone: values.timeZone }) } catch { errors.timeZone = 'Enter a valid IANA time zone, such as America/Toronto.' }
  }
  const uniqueKey = entity === 'aircraft' ? 'registration' : entity === 'flights' ? 'flightNumber' : 'code'
  const duplicate = data[entity].some(row => row.id !== editingId && String(row[uniqueKey]).toUpperCase() === values[uniqueKey] &&
    (entity !== 'gates' || row.airportId === values.airportId) && (entity !== 'flights' || row.departureAt === values.departureAt))
  if (duplicate) errors[uniqueKey] = `This ${uniqueKey === 'registration' ? 'registration' : uniqueKey === 'flightNumber' ? 'flight number and departure time' : 'code'} is already used.`
  if (entity === 'flights') {
    if (values.departureAirportId && values.departureAirportId === values.arrivalAirportId) errors.arrivalAirportId = 'Arrival and departure airports must differ.'
    for (const key of ['departureAt', 'arrivalAt']) if (values[key] && Number.isNaN(Date.parse(`${values[key]}Z`))) errors[key] = 'Enter a valid UTC date and time.'
    if (values.departureAt && values.arrivalAt && Date.parse(`${values.arrivalAt}Z`) <= Date.parse(`${values.departureAt}Z`)) errors.arrivalAt = 'Arrival must be after departure (UTC).'
    for (const side of ['departure', 'arrival']) {
      const gate = data.gates.find(row => row.id === values[`${side}GateId`])
      if (gate && gate.airportId !== values[`${side}AirportId`]) errors[`${side}GateId`] = 'Gate must belong to the selected airport.'
    }
  }
  return errors
}

export function deletionBlocker(entity, id, data) {
  const referenced = (rows, keys) => rows.some(row => keys.some(key => row[key] === id))
  if (entity === 'airports' && (referenced(data.gates, ['airportId']) || referenced(data.flights, ['departureAirportId', 'arrivalAirportId']))) return 'This airport is used by a gate or flight. Update those sample records first.'
  if (entity === 'airlines' && referenced(data.aircraft, ['airlineId'])) return 'This airline is used by an aircraft. Update that sample record first.'
  if (entity === 'aircraft' && referenced(data.flights, ['aircraftId'])) return 'This aircraft is used by a flight. Update that sample record first.'
  if (entity === 'gates' && referenced(data.flights, ['departureGateId', 'arrivalGateId'])) return 'This gate is used by a flight. Update that sample record first.'
  return ''
}
