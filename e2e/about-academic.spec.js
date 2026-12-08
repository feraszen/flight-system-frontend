import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

test('approved academic About page and shared icon navigation remain usable across screen sizes', async ({ page }, testInfo) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/airports', route => route.fulfill({ json: finalAirports }))
  await page.route('**/api/flights', route => route.fulfill({ json: finalFlights }))
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures }))
  await page.goto('/about')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Academic demonstration only' })).toBeVisible()
  await expect(page.locator('a[href^="mailto:"], a[href^="tel:"], a[href*="//skylink.ca"]')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Visit project website' })).toHaveAttribute('href', 'https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/')
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`about-academic-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`about-academic-${width}`, { path, contentType: 'image/png' })
  }
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  for (const [name, path] of [['Home', '/'], ['Arrivals', '/arrivals'], ['Departures', '/departures'], ['Administration', '/management/airports'], ['About us', '/about']]) {
    const link = nav.getByRole('link', { name, exact: true })
    await expect(link.locator('svg')).toHaveAttribute('aria-hidden', 'true')
    await link.click()
    await expect(page).toHaveURL(url => url.pathname === path)
    await expect(link).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('.brand-header')).toHaveCSS('background-color', 'rgb(245, 247, 246)')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  expect(errors).toEqual([])
})
