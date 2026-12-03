export function createApiClient(baseUrl, fetcher = globalThis.fetch) {
  const root = baseUrl.replace(/\/+$/, '')
  const validId = (id) => Number.isInteger(id) && id > 0
  const nonEmpty = (value) => typeof value === 'string' && !!value.trim()
  const validAirport = (airport) => airport && validId(airport.id) && nonEmpty(airport.name) && nonEmpty(airport.code)
  return {
    async listAirports(signal) {
      const response = await fetcher(`${root}/airports`, {
        headers: { Accept: 'application/json' }, signal,
      })
      if (!response.ok) throw new Error(`Airport request failed (${response.status})`)
      const airports = await response.json()
      if (!Array.isArray(airports) || airports.some((airport) =>
        !airport || !Number.isInteger(airport.id) || airport.id <= 0 ||
        typeof airport.name !== 'string' || !airport.name.trim() ||
        typeof airport.code !== 'string' || !airport.code.trim())) {
        throw new Error('Unexpected airport response; review the API contract')
      }
      return airports
    },
    async listFlights(signal) {
      const response = await fetcher(`${root}/flights`, {
        headers: { Accept: 'application/json' }, signal,
      })
      if (!response.ok) throw new Error(`Flight request failed (${response.status})`)
      const flights = await response.json()
      if (!Array.isArray(flights) || flights.some((flight) =>
        !flight || !validId(flight.id) || !validAirport(flight.departureAirport) ||
        !validAirport(flight.arrivalAirport) || !flight.aircraft || !validId(flight.aircraft.id) ||
        !nonEmpty(flight.aircraft.type) || !nonEmpty(flight.aircraft.airlineName))) {
        throw new Error('Unexpected flight response; review the API contract')
      }
      return flights
    },
  }
}

export const { listAirports, listFlights } = createApiClient(import.meta.env.VITE_API_BASE_URL || '/api')
