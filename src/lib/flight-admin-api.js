import { authenticatedFetch } from './admin-session'
import { flightKeys, flightStatuses } from './flight-contract'
export const flightFields = flightKeys
const validId = value => Number.isInteger(value) && value > 0
const validFlight = row => row && ['id', 'airlineId', 'aircraftId', 'originAirportId', 'destinationAirportId'].every(key => validId(row[key])) && ['departureGateId', 'arrivalGateId'].every(key => row[key] === null || validId(row[key])) && ['flightNumber', 'airlineName', 'aircraftModel', 'originAirportCode', 'destinationAirportCode'].every(key => typeof row[key] === 'string' && row[key].trim()) && ['scheduledDeparture', 'scheduledArrival'].every(key => typeof row[key] === 'string' && row[key].endsWith('Z') && !Number.isNaN(Date.parse(row[key]))) && flightStatuses.includes(row.status)

export function createFlightAdminApi(baseUrl, fetcher = authenticatedFetch) {
  const root = `${baseUrl.replace(/\/+$/, '')}/flights`
  const itemUrl = id => {
    if (!Number.isInteger(id) || id <= 0) throw new Error('Invalid flight ID')
    return `${root}/${id}`
  }
  async function request(url, method = 'GET', values, signal) {
    const response = await fetcher(url, {
      method, signal, headers: { Accept: 'application/json', ...(values ? { 'Content-Type': 'application/json' } : {}) },
      ...(values ? { body: JSON.stringify(Object.fromEntries(flightFields.map(key => [key, values[key]]))) } : {}),
    })
    if (response.status === 204 && response.ok) return null
    const body = await response.json().catch(() => null)
    if (!response.ok) {
      const error = new Error(typeof body?.message === 'string' ? body.message : `Flight request failed (${response.status})`)
      error.status = response.status
      error.errors = Object.fromEntries(flightFields.filter(key => typeof body?.errors?.[key] === 'string').map(key => [key, body.errors[key]]))
      throw error
    }
    if (method === 'GET' ? !Array.isArray(body) || !body.every(validFlight) : !validFlight(body)) throw new Error('Unexpected flight response; check the final API URL and contract')
    return body
  }
  return {
    list: signal => request(root, 'GET', undefined, signal),
    create: values => request(root, 'POST', values),
    update: async (id, values) => request(itemUrl(id), 'PUT', values),
    remove: async id => request(itemUrl(id), 'DELETE'),
  }
}
