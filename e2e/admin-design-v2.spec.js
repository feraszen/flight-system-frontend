import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

test('administration prototype reads actual-shaped snapshots and keeps airport edits local', async ({ page }, testInfo) => {
  const methods = [], errors = []
  const data = {
    airports: finalAirports, flights: finalFlights,
    airlines: [{ id: 1, name: 'Air Canada', iataCode: 'AC', country: 'Canada' }],
    aircraft: [{ id: 1, registrationNumber: 'PREVIEW-1', manufacturer: 'Boeing', model: '737', capacity: 180, airlineId: 1, airlineName: 'Air Canada' }],
    gates: [{ id: 1, gateNumber: 'A1', terminal: '1', airportId: 1, airportCode: 'YYZ' }],
  }
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/**', route => {
    methods.push(route.request().method())
    expect(route.request().method()).toBe('GET')
    const resource = new URL(route.request().url()).pathname.split('/').at(-1)
    return route.fulfill({ json: data[resource] })
  })
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures }))
  await page.goto('/preview/admin-design')
  await expect(page.getByText('API snapshot loaded')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Airport count' })).toContainText('3')
  await expect(page.getByRole('heading', { name: 'Administration dashboard' })).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Design workspace navigation' })
  for (const width of [1440, 1073, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.mouse.move(1, 1)
    await page.mouse.wheel(0, -100000)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`admin-dashboard-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`admin-dashboard-${width}`, { path, contentType: 'image/png' })
  }
  await nav.getByRole('link', { name: 'Airports', exact: false }).click()
  await expect(page.getByRole('heading', { name: 'Manage airports' })).toBeVisible()
  await page.getByLabel('Search airports').fill('Dubai')
  await expect(page.getByRole('rowheader', { name: 'DXB' })).toBeVisible()
  await expect(page.getByRole('rowheader', { name: 'YYZ' })).toHaveCount(0)
  await page.getByLabel('Search airports').clear()
  await page.getByRole('button', { name: 'Add airport', exact: true }).click()
  for (const [label, value] of [['Name', 'Preview Airport'], ['IATA code', 'ZZZ'], ['City', 'Toronto'], ['Country', 'Canada'], ['Time zone', 'America/Toronto']]) await page.getByLabel(label, { exact: true }).fill(value)
  await page.getByRole('button', { name: 'Save airport' }).click()
  await expect(page.getByRole('status')).toContainText('No cloud data changed')
  await nav.getByRole('link', { name: /Overview/ }).click()
  await expect(page.getByRole('region', { name: 'Airport count' })).toContainText('4')
  await nav.getByRole('link', { name: 'Airports', exact: false }).click()
  await page.getByRole('button', { name: 'Edit ZZZ', exact: true }).click()
  await page.getByLabel('Name', { exact: true }).fill('Updated Preview Airport')
  await page.getByRole('button', { name: 'Save airport' }).click()
  await expect(page.getByText('Updated Preview Airport')).toBeVisible()
  await page.getByRole('button', { name: 'Delete ZZZ', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(page.getByRole('rowheader', { name: 'ZZZ' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Delete YYZ', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(page.getByRole('alert')).toContainText('referenced')
  await page.getByRole('button', { name: 'Cancel deletion' }).click()
  await page.getByRole('button', { name: 'Edit YYZ', exact: true }).click()
  await page.getByLabel('Name', { exact: true }).fill('Local rename')
  await page.getByRole('button', { name: 'Save airport' }).click()
  await page.getByRole('button', { name: 'Reset local changes' }).click()
  await expect(page.getByText('Toronto Pearson International Airport', { exact: true })).toBeVisible()
  for (const width of [1440, 1073, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.mouse.move(1, 1)
    await page.mouse.wheel(0, -100000)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`admin-airports-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`admin-airports-${width}`, { path, contentType: 'image/png' })
  }
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Manage airports' })).toBeVisible()
  await expect(page.getByRole('rowheader', { name: 'ZZZ' })).toHaveCount(0)
  expect(methods.every(method => method === 'GET')).toBe(true)
  expect(errors).toEqual([])
})
