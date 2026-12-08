import { expect, it, vi } from 'vitest'
import { describeWeather, formatLocalFetchTime, loadAirportWeather, summarizeFlights } from './live-feeds'

const forecast = () => ({ hourly_units: { temperature_2m: '°C', precipitation_probability: '%', wind_speed_10m: 'km/h' }, hourly: { time: Array.from({ length: 24 }, (_, i) => 1800000000 + i * 3600), temperature_2m: Array(24).fill(7), precipitation_probability: Array(24).fill(40), wind_speed_10m: Array(24).fill(12), weather_code: Array(24).fill(0) } })
it('uses forecast condition codes for sun, cloud, rain, fog, snow and storm icons', () => {
  for (const [code, text] of [[0, '☀ Clear'], [2, '🌤 Partly cloudy'], [3, '☁ Cloudy'], [61, '🌧 Rain'], [45, '🌫 Fog'], [73, '🌨 Snow'], [95, '⛈ Thunderstorm'], [4, '◇ Unknown conditions']]) expect(describeWeather(code)).toBe(text)
})
it('shows fetch time in the visitor timezone including date rollover and daylight saving', () => {
  expect(formatLocalFetchTime('2026-12-08T02:06:46Z', 'America/St_Johns')).toBe('2026-12-07 22:36:46 NST')
  expect(formatLocalFetchTime('2026-12-08T02:06:46Z', 'Asia/Dubai')).toBe('2026-12-08 06:06:46 GMT+4')
  expect(formatLocalFetchTime('2026-07-08T02:06:46Z', 'America/St_Johns')).toBe('2026-07-07 23:36:46 NDT')
})
it('requests 24 forecast hours for three fixed airports without sending credentials', async () => {
  const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => [forecast(), forecast(), forecast()] })
  const result = await loadAirportWeather(undefined, fetcher)
  expect(result.join(' ')).toContain('YYZ')
  expect(result.join(' ')).toContain('DXB')
  expect(result.join(' ')).toContain('FRA')
  expect(result[0]).toContain('7–7°C')
  expect(result[0]).toContain('40%')
  expect(result[0]).toContain('☀ Clear')
  expect(result[0]).toContain('💨 wind')
  const [url, options] = fetcher.mock.calls[0]
  expect(new URL(url).searchParams.get('forecast_hours')).toBe('24')
  expect(new URL(url).searchParams.get('hourly')).toContain('weather_code')
  expect(options.credentials).toBe('omit')
  expect(options.headers).toBeUndefined()
})
it('rejects failed, incomplete or invalid weather data instead of inventing a forecast', async () => {
  await expect(loadAirportWeather(undefined, async () => ({ ok: false }))).rejects.toThrow()
  await expect(loadAirportWeather(undefined, async () => ({ ok: true, json: async () => [forecast()] }))).rejects.toThrow()
  const bad = forecast(); bad.hourly.temperature_2m[0] = null
  await expect(loadAirportWeather(undefined, async () => ({ ok: true, json: async () => [bad, forecast(), forecast()] }))).rejects.toThrow()
  const wrongUnits = forecast(); wrongUnits.hourly_units.wind_speed_10m = 'mp/h'
  await expect(loadAirportWeather(undefined, async () => ({ ok: true, json: async () => [wrongUnits, forecast(), forecast()] }))).rejects.toThrow()
})
it('summarizes actual project status and UTC schedule, caps records and handles an empty database', () => {
  const row = { flightNumber: 'AC101', originAirportCode: 'YYZ', destinationAirportCode: 'YYT', status: 'DELAYED', scheduledDeparture: '2026-12-03T12:00:00Z' }
  expect(summarizeFlights([row])[0]).toContain('AC101 · YYZ → YYT · DELAYED')
  expect(summarizeFlights([row])[0]).toContain('2026-12-03 12:00 UTC')
  expect(summarizeFlights([row])[0]).toMatch(/^⏱ /)
  expect(summarizeFlights([{ ...row, status: 'ARRIVED' }])[0]).toMatch(/^🛬 /)
  expect(summarizeFlights([{ ...row, status: 'DEPARTED' }])[0]).toMatch(/^🛫 /)
  expect(summarizeFlights(Array(12).fill(row))).toHaveLength(9)
  expect(summarizeFlights([])).toEqual(['No project flight records available.'])
})
