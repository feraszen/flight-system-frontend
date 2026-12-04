import { authenticatedFetch } from './admin-session'
export const aircraftFields = ['registrationNumber', 'manufacturer', 'model', 'capacity', 'airlineId']
const validAircraft = row => row && Number.isInteger(row.id) && row.id > 0 && ['registrationNumber', 'manufacturer', 'model', 'airlineName'].every(key => typeof row[key] === 'string' && row[key].trim()) && Number.isInteger(row.capacity) && row.capacity > 0 && Number.isInteger(row.airlineId) && row.airlineId > 0

export function createAircraftAdminApi(baseUrl, fetcher = authenticatedFetch) {
  const root = `${baseUrl.replace(/\/+$/, '')}/aircraft`
  const itemUrl = id => {
    if (!Number.isInteger(id) || id <= 0) throw new Error('Invalid aircraft ID')
    return `${root}/${id}`
  }
  async function request(url, method = 'GET', values, signal) {
    const response = await fetcher(url, {
      method, signal, headers: { Accept: 'application/json', ...(values ? { 'Content-Type': 'application/json' } : {}) },
      ...(values ? { body: JSON.stringify(Object.fromEntries(aircraftFields.map(key => [key, values[key]]))) } : {}),
    })
    if (response.status === 204 && response.ok) return null
    const body = await response.json().catch(() => null)
    if (!response.ok) {
      const error = new Error(typeof body?.message === 'string' ? body.message : `Aircraft request failed (${response.status})`)
      error.status = response.status
      error.errors = Object.fromEntries(aircraftFields.filter(key => typeof body?.errors?.[key] === 'string').map(key => [key, body.errors[key]]))
      throw error
    }
    if (method === 'GET' ? !Array.isArray(body) || !body.every(validAircraft) : !validAircraft(body)) throw new Error('Unexpected aircraft response; check the final API URL and contract')
    return body
  }
  return {
    list: signal => request(root, 'GET', undefined, signal),
    create: values => request(root, 'POST', values),
    update: async (id, values) => request(itemUrl(id), 'PUT', values),
    remove: async id => request(itemUrl(id), 'DELETE'),
  }
}
