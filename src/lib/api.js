import { createAirportAdminApi } from './airport-admin-api'
import { createFlightAdminApi } from './flight-admin-api'

export function createApiClient(baseUrl, fetcher = globalThis.fetch) {
  return {
    listAirports: createAirportAdminApi(baseUrl, fetcher).list,
    listFlights: createFlightAdminApi(baseUrl, fetcher).list,
  }
}

export const { listAirports, listFlights } = createApiClient(import.meta.env.VITE_API_BASE_URL || '/api')