import { expect, test } from '@playwright/test'

const airports = [
  { id: 1, code: 'YYZ', name: 'Toronto Pearson International Airport' },
  { id: 2, code: 'DXB', name: 'Dubai International Airport' },
  { id: 3, code: 'FRA', name: 'Frankfurt International Airport' },
]

const flights = [
  { id: 1, departureAirport: airports[1], arrivalAirport: airports[2], aircraft: { id: 2, type: 'Airbus A380', airlineName: 'Emirates' } },
  { id: 2, departureAirport: airports[2], arrivalAirport: airports[0], aircraft: { id: 3, type: 'Airbus A350', airlineName: 'Lufthansa' } },
  { id: 3, departureAirport: airports[0], arrivalAirport: airports[1], aircraft: { id: 1, type: 'Boeing 737 MAX', airlineName: 'Air Canada' } },
  { id: 4, departureAirport: airports[1], arrivalAirport: airports[0], aircraft: { id: 2, type: 'Airbus A380', airlineName: 'Emirates' } },
]

test.beforeEach(async ({ page }) => {
  await page.route('**/api/flights', (route) => route.fulfill({ json: flights }))
})

test('airport selection and route navigation work in the production build', async ({ page }) => {
  const pageErrors = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.route('**/api/airports', (route) => route.fulfill({ json: airports }))
  await page.goto('/')
  await page.getByRole('combobox', { name: 'Airport' }).selectOption('3')
  await expect(page.getByRole('heading', { name: 'FRA · Arrivals' })).toBeVisible()
  await expect(page.getByText('Record #1', { exact: true })).toBeVisible()
  await expect(page.getByText('Record #2', { exact: true })).not.toBeVisible()
  await page.getByRole('link', { name: 'Departures', exact: true }).click()
  await expect(page.getByRole('heading', { name: /· Departures/ })).toBeVisible()
  await expect(page.getByText('Record #2', { exact: true })).toBeVisible()
  await expect(page.getByText('Record #1', { exact: true })).not.toBeVisible()
  await page.getByRole('link', { name: 'Administration', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Administration' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Administration' })).toBeVisible()
  expect(pageErrors).toEqual([])
})

test('a failed request can be retried', async ({ page }) => {
  let requests = 0
  await page.route('**/api/airports', (route) => {
    requests += 1
    return requests === 1 ? route.fulfill({ status: 503, body: 'Unavailable' }) : route.fulfill({ json: airports })
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('combobox', { name: 'Airport' })).toBeVisible()
})

test('the mobile layout fits the viewport and supports keyboard navigation', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.route('**/api/airports', (route) => route.fulfill({ json: airports }))
  await page.goto('/')
  await expect(page.getByRole('combobox', { name: 'Airport' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  const fitsViewport = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  expect(fitsViewport).toBe(true)
  await expect(page.getByRole('table', { name: 'Arrivals at YYZ' })).toBeVisible()
  await page.getByRole('heading', { name: 'Arrivals', exact: true }).click()
  const screenshotPath = testInfo.outputPath('mobile-foundation.png')
  await page.screenshot({ path: screenshotPath, fullPage: true })
  await testInfo.attach('mobile-foundation', { path: screenshotPath, contentType: 'image/png' })
})

test('flight request failure is isolated and can be retried', async ({ page }) => {
  let requests = 0
  await page.route('**/api/airports', (route) => route.fulfill({ json: airports }))
  await page.route('**/api/flights', (route) => {
    requests += 1
    return requests === 1 ? route.fulfill({ status: 503 }) : route.fulfill({ json: flights })
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('Unable to load flights')
  await expect(page.getByRole('combobox', { name: 'Airport' })).toBeEnabled()
  await page.getByRole('button', { name: 'Retry flights' }).click()
  await expect(page.getByRole('table', { name: 'Arrivals at YYZ' })).toBeVisible()
})
