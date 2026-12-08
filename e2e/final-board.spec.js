import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'

test('final boards show all six airport counts and reload status without writes', async ({ page }, testInfo) => {
  let flights = structuredClone(finalFlights)
  const methods = [], errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/airports', route => { methods.push(route.request().method()); return route.fulfill({ json: finalAirports }) })
  await page.route('**/api/flights', route => { methods.push(route.request().method()); return route.fulfill({ json: flights }) })
  for (const [path, title, counts] of [['/arrivals', 'Arrivals', [2, 1, 1]], ['/departures', 'Departures', [1, 2, 1]]]) {
    await page.goto(path)
    for (let index = 0; index < finalAirports.length; index++) {
      const airport = finalAirports[index]
      await page.getByRole('combobox', { name: 'Airport' }).selectOption(String(airport.id))
      const table = page.getByRole('table', { name: `${title} at ${airport.iataCode}` })
      await expect(table.getByRole('rowheader')).toHaveCount(counts[index])
      await expect(table.getByRole('columnheader', { name: 'Scheduled (UTC)' })).toBeVisible()
      await expect(table.getByRole('columnheader', { name: 'Gate', exact: true })).toBeVisible()
    }
  }
  await page.goto('/arrivals')
  await expect(page.getByRole('rowheader', { name: 'DEMO102' })).toBeVisible()
  flights = flights.map(row => row.id === 2 ? { ...row, status: 'CANCELLED' } : row)
  await page.getByRole('button', { name: 'Refresh flights' }).click()
  await expect(page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'DEMO102' }) })).toContainText('CANCELLED')
  for (const width of [1280, 876, 390]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`final-board-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`final-board-${width}`, { path, contentType: 'image/png' })
  }
  expect(methods.every(method => method === 'GET')).toBe(true)
  expect(errors).toEqual([])
})
