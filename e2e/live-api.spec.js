import { expect, test } from '@playwright/test'

test('local browser reads the actual API and filters all three airports', async ({ page, request }, testInfo) => {
  test.skip(process.env.SKYLINK_LIVE_API !== '1', 'Opt-in: requires developer API/MySQL and Vite on port 5173')
  const airportResponse = await request.get('http://127.0.0.1:8081/api/airports')
  const flightResponse = await request.get('http://127.0.0.1:8081/api/flights')
  expect(airportResponse.ok()).toBe(true)
  expect(flightResponse.ok()).toBe(true)
  const airports = await airportResponse.json()
  const flights = await flightResponse.json()
  expect(airports.map(a => a.iataCode)).toEqual(expect.arrayContaining(['YYZ', 'DXB', 'FRA']))
  expect(flights.length).toBeGreaterThan(0)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))

  for (const direction of ['arrivals', 'departures']) {
    await page.goto(`http://127.0.0.1:5173/${direction === 'arrivals' ? '' : 'departures'}`)
    for (const code of ['YYZ', 'DXB', 'FRA']) {
      const airport = airports.find(a => a.iataCode === code)
      await page.getByRole('combobox', { name: 'Airport' }).selectOption(String(airport.id))
      const expected = flights.filter(f => (direction === 'arrivals' ? f.destinationAirportId : f.originAirportId) === airport.id)
      const table = page.getByRole('table', { name: `${direction === 'arrivals' ? 'Arrivals' : 'Departures'} at ${code}` })
      await expect(table).toBeVisible()
      await expect(table.locator('tbody tr')).toHaveCount(expected.length)
      for (const record of expected) await expect(table.getByText(record.flightNumber, { exact: true })).toBeVisible()
    }
  }
  await page.goto('http://127.0.0.1:5173/')
  await expect(page.getByRole('table', { name: 'Arrivals at YYZ' })).toBeVisible()
  for (const [label, viewport] of [['desktop', { width: 1280, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    await page.setViewportSize(viewport)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const path = testInfo.outputPath(`live-flight-board-${label}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(label, { path, contentType: 'image/png' })
  }
  expect(errors).toEqual([])
})
