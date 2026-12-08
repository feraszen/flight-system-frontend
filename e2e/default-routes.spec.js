import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

test('deployed root serves green Home and old preview URLs redirect to canonical pages', async ({ page }, testInfo) => {
  await page.route('**/api/airports', route => route.fulfill({ json: finalAirports }))
  await page.route('**/api/flights', route => route.fulfill({ json: finalFlights }))
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures }))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Your airport network/ })).toBeVisible()
  await expect(page.locator('.brand-header')).toHaveCSS('background-color', 'rgb(245, 247, 246)')
  await expect(page.getByText('DESIGN PREVIEW', { exact: true })).toHaveCount(0)
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page')
  await nav.getByRole('link', { name: 'Arrivals', exact: true }).click()
  await expect(page).toHaveURL(/\/arrivals$/)
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).not.toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('table', { name: 'Arrivals at YYZ' })).toBeVisible()
  await page.goto('/preview/arrivals?airport=2#preview-main')
  await expect(page).toHaveURL(/\/arrivals\?airport=2#preview-main$/)
  await expect(page.getByRole('combobox', { name: 'Airport' })).toHaveValue('2')
  await page.reload(); await expect(page.getByRole('table', { name: 'Arrivals at DXB' })).toBeVisible()
  for (const [from, to, heading] of [['/preview/home', '/', /Your airport network/], ['/preview/departures', '/departures', 'Departures'], ['/preview/about', '/about', 'About us'], ['/preview/documentation', '/documentation', 'Project documentation'], ['/preview/management/airports', '/management/airports', 'Administrator sign in']]) {
    await page.goto(from); await expect(page).toHaveURL(new RegExp(`${to === '/' ? '/$' : to + '$'}`)); await expect(page.getByRole('heading', { name: heading, exact: typeof heading === 'string' })).toBeVisible()
  }
  await expect(page.getByRole('button', { name: 'Add airport', exact: true })).toHaveCount(0)
  await page.goto('/')
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 }); await page.mouse.move(1, 1); await page.mouse.wheel(0, -100000)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`default-home-${width}.png`); await page.screenshot({ path, fullPage: true }); await testInfo.attach(`default-home-${width}`, { path, contentType: 'image/png' })
  }
})
