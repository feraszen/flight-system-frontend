import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

test('reduced-motion tickers stay compact and all text can be scrolled by keyboard', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.route('**/api/airports', route => route.fulfill({ json: finalAirports }))
  await page.route('**/api/flights', route => route.fulfill({ json: finalFlights }))
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures }))
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Flight updates', exact: true })).toContainText('DEMO101')
  await expect(page.getByRole('region', { name: '24h weather', exact: true })).toContainText('FRA')
  for (const width of [320, 390, 700]) {
    await page.setViewportSize({ width, height: 844 })
    for (const ticker of await page.locator('.brand-ticker').all()) {
      const feed = ticker.locator('.ticker-window')
      expect((await feed.boundingBox()).height).toBeLessThanOrEqual(106)
      await expect(feed.locator('p')).toHaveCSS('animation-name', 'none')
      await expect(feed).toHaveAttribute('tabindex', '0')
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  const feed = page.locator('.aviation .ticker-window')
  expect(await feed.evaluate(n => n.scrollHeight > n.clientHeight)).toBe(true)
  await feed.focus()
  await page.keyboard.press('End')
  await expect.poll(() => feed.evaluate(n => n.scrollTop)).toBeGreaterThan(0)
  const path = testInfo.outputPath('reduced-motion-mobile.png')
  await page.screenshot({ path, fullPage: true })
  await testInfo.attach('reduced-motion-mobile', { path, contentType: 'image/png' })
})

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
