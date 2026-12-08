import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

test.beforeEach(async ({ page }) => { await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures })) })

test('green preview navigation, motion controls and responsive layout', async ({ page }, testInfo) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/airports', route => route.fulfill({ json: finalAirports }))
  await page.route('**/api/flights', route => route.fulfill({ json: finalFlights }))
  await page.goto('/preview/home')
  await expect(page.getByRole('heading', { name: 'Your airport network. One connected view.' })).toBeVisible()
  await page.getByRole('button', { name: 'Pause flight updates' }).click()
  await expect(page.getByRole('button', { name: 'Resume flight updates' })).toHaveAttribute('aria-pressed', 'true')
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`home-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`home-${width}`, { path, contentType: 'image/png' })
  }
  await page.getByRole('region', { name: 'Available airports' }).getByRole('link').nth(1).click()
  await expect(page.getByRole('combobox', { name: 'Airport' })).toHaveValue(String(finalAirports[1].id))
  await expect(page.getByText('UTC TIME', { exact: true })).toBeVisible()
  await page.getByRole('navigation', { name: 'Preview navigation' }).getByRole('link', { name: 'About us' }).click()
  await expect(page.getByRole('heading', { name: 'Feras Zen' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Darrell Declaro' })).toBeVisible()
  await page.getByRole('button', { name: 'Instagram — demo only' }).click()
  await expect(page.getByRole('status')).toContainText('no social account is connected')
  await page.getByRole('link', { name: '← Home' }).click()
  await page.goto('/preview/management/airports')
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await page.locator('.ticker-window p').first().evaluate(node => getComputedStyle(node).animationName)).toBe('none')
  expect(errors).toEqual([])
})

test('preview administration keeps all five pages inside the new shell', async ({ page }, testInfo) => {
  await page.route('**/api/**', route => route.fulfill({ json: new URL(route.request().url()).pathname.endsWith('/auth/login') ? { accessToken: 'preview-fixture-token', tokenType: 'Bearer', expiresIn: 900 } : [] }))
  await page.goto('/preview/management/airports')
  await page.getByLabel('Administrator password').fill('isolated-fixture-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  for (const resource of ['Airports', 'Airlines', 'Aircraft', 'Gates', 'Flights']) {
    await page.getByRole('navigation', { name: 'Management navigation' }).getByRole('link', { name: resource, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/preview/management/${resource.toLowerCase()}$`))
    await expect(page.getByRole('heading', { name: `Manage ${resource.toLowerCase()}`, exact: true })).toBeVisible()
    if (resource === 'Aircraft') await expect(page.getByRole('link', { name: 'Manage airlines', exact: true })).toHaveAttribute('href', '/preview/management/airlines')
    if (resource === 'Gates') await expect(page.getByRole('link', { name: 'Manage airports', exact: true })).toHaveAttribute('href', '/preview/management/airports')
    if (resource === 'Flights') await expect(page.getByRole('link', { name: 'Manage prerequisite records' })).toHaveAttribute('href', '/preview/management/airports')
  }
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`admin-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`admin-${width}`, { path, contentType: 'image/png' })
  }
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Administrator sign in' })).toBeVisible()
})
