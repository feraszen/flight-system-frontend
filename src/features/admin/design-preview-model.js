import { airportFields } from '../../lib/airport-admin-api'

function problem(message, status, errors = {}) { return Object.assign(new Error(message), { status, errors }) }

export function createAirportPreviewStore(initial, protectedIds = [], onChange = () => {}) {
  let rows = structuredClone(initial)
  const protectedSet = new Set(protectedIds)
  const copy = () => structuredClone(rows)
  function values(input, id) {
    const result = Object.fromEntries(airportFields.map(key => [key, String(input[key] ?? '').trim()]))
    result.iataCode = result.iataCode.toUpperCase()
    if (airportFields.some(key => !result[key] || result[key].length > 255)) throw problem('Complete all airport fields (maximum 255 characters).', 400)
    if (!/^[A-Z]{3}$/.test(result.iataCode)) throw problem('Use a three-letter IATA code.', 400, { iataCode: 'Enter exactly three letters.' })
    try { new Intl.DateTimeFormat('en', { timeZone: result.timezone }) } catch { throw problem('Invalid airport time zone.', 400) }
    if (rows.some(row => row.id !== id && row.iataCode.toUpperCase() === result.iataCode)) throw problem('An airport with this IATA code already exists in the preview.', 409, { iataCode: 'This code is already in use.' })
    return result
  }
  return {
    list: async () => copy(),
    create: async input => {
      const row = { ...values(input), id: Math.max(0, ...rows.map(item => item.id)) + 1 }
      rows = [...rows, row]; onChange(copy()); return structuredClone(row)
    },
    update: async (id, input) => {
      if (!rows.some(row => row.id === id)) throw problem('Preview airport not found.', 404)
      const row = { ...values(input, id), id }
      rows = rows.map(item => item.id === id ? row : item); onChange(copy()); return structuredClone(row)
    },
    remove: async id => {
      if (!rows.some(row => row.id === id)) throw problem('Preview airport not found.', 404)
      if (protectedSet.has(id)) throw problem('This airport is referenced by the source snapshot, or its references could not be verified. Add a temporary airport to test deletion.', 409)
      rows = rows.filter(row => row.id !== id); onChange(copy())
    },
  }
}
