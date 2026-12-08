import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

for (const [zone, expected] of [['America/St_Johns', '2026-12-07 22:36:46 NST'], ['Asia/Dubai', '2026-12-08 06:06:46 GMT+4']]) {
  test.describe(zone, () => {
    test.use({ timezoneId: zone })
    test('uses visitor local time for last update', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-08T02:06:46Z'))
      await page.route('**/api/airports', route => route.fulfill({ json: finalAirports }))
      await page.route('**/api/flights', route => route.fulfill({ json: finalFlights }))
      await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures }))
      await page.goto('/preview/home')
      for (const name of ['Flight updates', '24h weather']) await expect(page.getByRole('region', { name })).toContainText(`Updated ${expected}`)
      await page.setViewportSize({ width: 320, height: 900 })
      for (const span of await page.locator('.ticker-local-time').all()) {
        expect(await span.evaluate(node => getComputedStyle(node).whiteSpace)).toBe('nowrap')
        expect(await span.evaluate(node => node.getClientRects().length)).toBe(1)
      }
    })
  })
}

test('ticker polling propagates project changes and marks failed forecast refresh stale', async ({ page }, testInfo) => {
  await page.clock.install()
  let delayed = false, weatherUnavailable = false
  const methods = [], errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/airports', route => route.fulfill({ json: finalAirports }))
  await page.route('**/api/flights', route => {
    methods.push(route.request().method())
    return route.fulfill({ json: finalFlights.map(row => ({ ...row, status: delayed ? 'DELAYED' : row.status })) })
  })
  await page.route('https://api.open-meteo.com/**', route => weatherUnavailable ? route.fulfill({ status: 503 }) : route.fulfill({ json: weatherFixtures }))
  await page.goto('/preview/home')
  const flights = page.getByRole('region', { name: 'Flight updates' })
  const weather = page.getByRole('region', { name: '24h weather' })
  await expect(flights).toContainText('DEMO101')
  await expect(flights).not.toContainText('Project API · demo records')
  await expect(flights).toContainText('project demo records')
  await expect(page.getByRole('link', { name: /Weather data: Open-Meteo/ })).toHaveAttribute('href', 'https://open-meteo.com/')
  await expect(weather).toContainText('YYZ · 7–7°C')
  await expect(weather).toContainText('FRA · 7–7°C')
  await expect(weather).toContainText('Updated')
  await expect(weather.locator('.ticker-icon').first()).toHaveAttribute('aria-hidden', 'true')
  await expect(flights.locator('.ticker-icon').first()).toBeVisible()
  delayed = true
  await page.clock.fastForward(60001)
  await expect(flights.locator('p')).toContainText('YYZ → DXB · DELAYED')
  weatherUnavailable = true
  await page.clock.fastForward(1800001)
  await expect(weather).toContainText('STALE')
  await expect(weather).toContainText('YYZ · 7–7°C')
  await page.getByRole('button', { name: 'Pause 24h weather' }).click()
  await expect(page.getByRole('button', { name: 'Resume 24h weather' })).toHaveAttribute('aria-pressed', 'true')
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`live-tickers-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`live-tickers-${width}`, { path, contentType: 'image/png' })
  }
  expect(methods.every(method => method === 'GET')).toBe(true)
  expect(errors).toEqual([])
})
