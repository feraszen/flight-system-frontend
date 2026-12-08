export function formatLocalFetchTime(value, timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZoneName: 'short',
  }).formatToParts(new Date(value)).map(part => [part.type, part.value]))
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second} ${parts.timeZoneName}`
}

// Approximate airport locations for model forecasts, not instrument observations.
export const weatherAirports = [
  { code: 'YYZ', latitude: 43.6772, longitude: -79.6306 },
  { code: 'DXB', latitude: 25.2532, longitude: 55.3657 },
  { code: 'FRA', latitude: 50.0379, longitude: 8.5622 },
]

// WMO groups from https://open-meteo.com/en/docs; descriptive text remains visible.
export function describeWeather(code) {
  if (code === 0 || code === 1) return '☀ Clear'
  if (code === 2) return '🌤 Partly cloudy'
  if (code === 3) return '☁ Cloudy'
  if ([45, 48].includes(code)) return '🌫 Fog'
  if ([51, 53, 55].includes(code)) return '🌧 Drizzle'
  if ([56, 57, 66, 67].includes(code)) return '🌧 Freezing precipitation'
  if ([61, 63, 65, 80, 81, 82].includes(code)) return '🌧 Rain'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '🌨 Snow'
  if ([95, 96, 97, 99].includes(code)) return '⛈ Thunderstorm'
  return '◇ Unknown conditions'
}

export async function loadAirportWeather(signal, fetcher = globalThis.fetch) {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: weatherAirports.map(item => item.latitude).join(','),
    longitude: weatherAirports.map(item => item.longitude).join(','),
    hourly: 'temperature_2m,precipitation_probability,wind_speed_10m,weather_code',
    forecast_hours: '24', timezone: 'GMT', timeformat: 'unixtime',
    temperature_unit: 'celsius', wind_speed_unit: 'kmh',
  })
  const response = await fetcher(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!response.ok) throw new Error('Weather provider unavailable')
  const data = await response.json()
  if (!Array.isArray(data) || data.length !== weatherAirports.length) throw new Error('Unexpected weather locations')
  return data.map((location, index) => {
    const { hourly: hours, hourly_units: units } = location || {}
    const fields = ['time', 'temperature_2m', 'precipitation_probability', 'wind_speed_10m', 'weather_code']
    if (!hours || fields.some(key => !Array.isArray(hours[key]) || hours[key].length !== 24 || hours[key].some(value => !Number.isFinite(value))) || units?.temperature_2m !== '°C' || units?.precipitation_probability !== '%' || units?.wind_speed_10m !== 'km/h') throw new Error('Incomplete weather forecast')
    if (hours.time.some((value, i) => value <= 0 || (i > 0 && value - hours.time[i - 1] !== 3600)) || hours.precipitation_probability.some(value => value < 0 || value > 100) || hours.wind_speed_10m.some(value => value < 0)) throw new Error('Invalid forecast values')
    if (hours.weather_code.some(code => !Number.isInteger(code) || code < 0 || code > 99)) throw new Error('Invalid weather code')
    const conditions = [...new Set(hours.weather_code.map(describeWeather))].join(' / ')
    const start = new Date(hours.time[0] * 1000).toISOString().slice(0, 16).replace('T', ' ')
    const end = new Date((hours.time[23] + 3600) * 1000).toISOString().slice(0, 16).replace('T', ' ')
    return `${weatherAirports[index].code} · ${Math.round(Math.min(...hours.temperature_2m))}–${Math.round(Math.max(...hours.temperature_2m))}°C · ${conditions} · 🌧 precipitation chance up to ${Math.round(Math.max(...hours.precipitation_probability))}% · 💨 wind up to ${Math.round(Math.max(...hours.wind_speed_10m))} km/h · ${start} to ${end} UTC`
  })
}

export function summarizeFlights(rows) {
  if (!Array.isArray(rows)) throw new Error('Unexpected flight records')
  if (!rows.length) return ['No project flight records available.']
  const entries = rows.slice(0, 8).map(row => {
    if (!row || !['flightNumber', 'originAirportCode', 'destinationAirportCode', 'status', 'scheduledDeparture'].every(key => typeof row[key] === 'string') || !Number.isFinite(Date.parse(row.scheduledDeparture))) throw new Error('Invalid flight record')
    const icon = { SCHEDULED: '✈', BOARDING: '🎫', DELAYED: '⏱', DEPARTED: '🛫', ARRIVED: '🛬', CANCELLED: '✖' }[row.status] || '✈'
    return `${icon} ${row.flightNumber} · ${row.originAirportCode} → ${row.destinationAirportCode} · ${row.status} · Departure ${new Date(row.scheduledDeparture).toISOString().slice(0, 16).replace('T', ' ')} UTC`
  })
  return [...entries, `Showing ${entries.length} of ${rows.length} project demo records · Not a worldwide operational flight feed`]
}
