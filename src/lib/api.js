export function createApiClient(baseUrl, fetcher = globalThis.fetch) {
  const root = baseUrl.replace(/\/+$/, '')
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
  }
}

export const { listAirports } = createApiClient(import.meta.env.VITE_API_BASE_URL || '/api')
