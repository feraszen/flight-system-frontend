import { expect, test } from '@playwright/test'
import { finalAirports } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

test('approved connected identity preserves sign-in, authenticated writes and session expiry on reload', async ({ page }, testInfo) => {
  let airports = structuredClone(finalAirports)
  const writes = []
  await page.route('**/api/**', route => {
    const request = route.request(), path = new URL(request.url()).pathname
    if (path.endsWith('/auth/login')) return route.fulfill({ json: { accessToken: 'connected-fixture-token', tokenType: 'Bearer', expiresIn: 900 } })
    if (request.method() !== 'GET') {
      expect(request.headers().authorization).toBe('Bearer connected-fixture-token')
      writes.push(request.method())
      if (request.method() === 'POST' && path.endsWith('/airports')) {
        const row = { ...request.postDataJSON(), id: 99 }; airports.push(row); return route.fulfill({ status: 201, json: row })
      }
      if (request.method() === 'DELETE' && path.endsWith('/airports/99')) { airports = airports.filter(row => row.id !== 99); return route.fulfill({ status: 204 }) }
      throw new Error('Unexpected fixture write')
    }
    return route.fulfill({ json: path.endsWith('/airports') ? airports : [] })
  })
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures }))
  await page.goto('/preview/management/airports')
  await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Management navigation' })).toHaveCount(0)
  await page.getByLabel('Administrator password').fill('isolated-fixture-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByText('Authenticated workspace')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Add airport', exact: true })).toBeEnabled()
  await expect(page.getByText('Interactive design preview')).toHaveCount(0)
  await page.getByRole('button', { name: 'Add airport', exact: true }).click()
  for (const [label, value] of [['Name', 'Connected Test Airport'], ['IATA code', 'ZZZ'], ['City', 'Toronto'], ['Country', 'Canada'], ['Time zone', 'America/Toronto']]) await page.getByLabel(label, { exact: true }).fill(value)
  await page.getByRole('button', { name: 'Save airport' }).click()
  await expect(page.getByText('Airport saved by the API. Refresh the list to verify persisted data.')).toBeVisible()
  await page.getByRole('button', { name: 'Refresh dashboard' }).click()
  await expect(page.getByRole('region', { name: 'Airport count' })).toContainText('4')
  await page.getByRole('button', { name: 'Delete ZZZ', exact: true }).click(); await page.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(page.getByText('Airport deleted by the API.')).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Management navigation' })
  await nav.getByRole('link', { name: 'Overview', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Administration dashboard' })).toBeVisible()
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 }); await page.mouse.move(1, 1); await page.mouse.wheel(0, -100000)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (width === 1440) expect((await page.locator('.connected-admin').boundingBox()).x).toBeLessThan(100)
    const path = testInfo.outputPath(`connected-dashboard-${width}.png`); await page.screenshot({ path, fullPage: true }); await testInfo.attach(`connected-dashboard-${width}`, { path, contentType: 'image/png' })
  }
  expect(writes).toEqual(['POST', 'DELETE'])
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
  await expect(page.getByText('Authenticated workspace')).toHaveCount(0)
  await page.reload(); await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
})
