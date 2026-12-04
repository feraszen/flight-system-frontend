import { signInForTest } from './admin-auth-helper'
import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'

for (const width of [320, 390, 768, 1024, 1440]) test(`boards and connected flight form fit ${width}px`, async ({ page }, testInfo) => {
  const data = {
    airports: finalAirports, flights: finalFlights, gates: [],
    airlines: [{ id: 11, name: 'Air Canada', iataCode: 'AC', country: 'Canada' }],
    aircraft: [{ id: 21, registrationNumber: 'DEMO-AC1', manufacturer: 'Boeing', model: '737', capacity: 180, airlineId: 11, airlineName: 'Air Canada' }],
  }
  for (const [resource, json] of Object.entries(data)) {
    await page.route(`**/api/${resource}`, route => route.fulfill({ json }))
  }
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/departures', '/management/flights']) {
      await page.goto(path); await signInForTest(page)
      if (path.includes('management')) await page.getByRole('button', { name: 'Add flight', exact: true }).click()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (width <= 390) {
        for (const control of await page.locator('input, select').all()) {
          const box = await control.boundingBox()
          expect(box.x).toBeGreaterThanOrEqual(0)
          expect(box.x + box.width).toBeLessThanOrEqual(width)
          expect(await control.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16)
        }
        const image = testInfo.outputPath(`${path.includes('management') ? 'flight-form' : path === '/' ? 'arrivals' : 'departures'}-${width}.png`)
        await page.screenshot({ path: image, fullPage: true })
        await testInfo.attach(`${path}-${width}`, { path: image, contentType: 'image/png' })
      }
    }
})
