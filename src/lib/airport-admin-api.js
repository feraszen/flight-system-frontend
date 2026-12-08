import { authenticatedFetch } from './admin-session'
export const airportFields = ['name', 'iataCode', 'city', 'country', 'timezone']
const validAirport = row => row && Number.isInteger(row.id) && row.id > 0 && airportFields.every(key => typeof row[key] === 'string' && row[key].trim())

export function createAirportAdminApi(baseUrl, fetcher = authenticatedFetch) {
  const root = `${baseUrl.replace(/\/+$/, '')}/airports`
  const itemUrl = id => {
    if (!Number.isInteger(id) || id <= 0) throw new Error('Invalid airport ID')
    return `${root}/${id}`
  }
  async function request(url, method = 'GET', values, signal) {
    const response = await fetcher(url, {
      method, signal, headers: { Accept: 'application/json', ...(values ? { 'Content-Type': 'application/json' } : {}) },
      ...(values ? { body: JSON.stringify(Object.fromEntries(airportFields.map(key => [key, values[key]]))) } : {}),
    })
    if (response.status === 204 && response.ok) return null
    const body = await response.json().catch(() => null)
    if (!response.ok) {
      const error = new Error(typeof body?.message === 'string' ? body.message : `Airport request failed (${response.status})`)
      error.status = response.status
      error.errors = Object.fromEntries(airportFields.filter(key => typeof body?.errors?.[key] === 'string').map(key => [key, body.errors[key]]))
      throw error
    }
    if (method === 'GET' ? !Array.isArray(body) || !body.every(validAirport) : !validAirport(body)) throw new Error('Unexpected airport response; check the final API URL and contract')
    return body
  }
  return {
    list: signal => request(root, 'GET', undefined, signal),
    create: values => request(root, 'POST', values),
    update: async (id, values) => request(itemUrl(id), 'PUT', values),
    remove: async id => request(itemUrl(id), 'DELETE'),
  }
}
