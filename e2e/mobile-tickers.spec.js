import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

test('mobile ticker labels stay above clipped moving text without overlapping controls', async ({ page }, testInfo) => {
  await page.route('**/api/airports', route => route.fulfill({ json: finalAirports }))
  await page.route('**/api/flights', route => route.fulfill({ json: finalFlights }))
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures }))
  await page.goto('/about')
  await expect(page.getByRole('region', { name: 'Flight updates' })).toContainText('DEMO101')
  await expect(page.getByRole('region', { name: '24h weather' })).toContainText('YYZ')
  for (const width of [320, 390, 700]) {
    await page.setViewportSize({ width, height: 900 })
    for (const name of ['Flight updates', '24h weather']) {
      const ticker = page.getByRole('region', { name })
      const source = await ticker.locator('.ticker-source').boundingBox()
      const window = await ticker.locator('.ticker-window').boundingBox()
      const button = await ticker.getByRole('button').boundingBox()
      expect(window.y).toBeGreaterThanOrEqual(source.y + source.height)
      expect(window.x + window.width).toBeLessThanOrEqual(button.x)
      await expect(ticker.locator('.ticker-window')).toHaveCSS('overflow-x', 'hidden')
      await ticker.getByRole('button').click()
      await expect(ticker.locator('p')).toHaveCSS('animation-play-state', 'paused')
      await ticker.getByRole('button').click()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const path = testInfo.outputPath(`mobile-tickers-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`mobile-tickers-${width}`, { path, contentType: 'image/png' })
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const ticker of await page.locator('.brand-ticker').all()) {
    await expect(ticker.locator('p')).toHaveCSS('animation-name', 'none')
  }
})
