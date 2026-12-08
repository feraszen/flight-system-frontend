import { expect, test } from '@playwright/test'
import { finalAirports, finalFlights } from '../src/test/final-flight-fixtures'
import { weatherFixtures } from '../src/test/weather-fixtures'

test('flight boards show readable colored badges and local logos beside airline names', async ({ page }, testInfo) => {
  const statuses = ['SCHEDULED', 'CANCELLED', 'ARRIVED', 'BOARDING', 'DELAYED', 'DEPARTED']
  const flights = statuses.map((status, index) => ({ ...finalFlights[1], id: index + 20, flightNumber: `BRAND${index + 1}`, status, airlineName: ['Lufthansa', 'Emirates', 'Air Canada'][index % 3] }))
  await page.route('**/api/airports', route => route.fulfill({ json: finalAirports }))
  await page.route('**/api/flights', route => route.fulfill({ json: flights }))
  await page.route('https://api.open-meteo.com/**', route => route.fulfill({ json: weatherFixtures }))
  await page.goto('/preview/arrivals')
  const table = page.getByRole('table', { name: 'Arrivals at YYZ' })
  for (const status of statuses) {
    const badge = table.locator(`[data-flight-status="${status}"]`)
    await expect(badge).toBeVisible()
    const tickerBadge = page.getByRole('region', { name: 'Flight updates' }).locator(`[data-flight-status="${status}"]`)
    await expect(tickerBadge).toHaveCSS('background-color', await badge.evaluate(node => getComputedStyle(node).backgroundColor))
    await expect(tickerBadge).toHaveCSS('color', await badge.evaluate(node => getComputedStyle(node).color))
  }
  for (const logo of await table.locator('.airline-identity img').all()) await expect(logo).toHaveJSProperty('naturalWidth', 64)
  const company = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'BRAND3' }) }).locator('.airline-identity')
  await expect(company).toContainText('Air Canada')
  await expect(company.locator('img')).toHaveAttribute('src', '/airlines/AC.png')
  for (const width of [1440, 1073, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await company.evaluate(node => {
      const logo = node.querySelector('img').getBoundingClientRect()
      const name = node.querySelector('span').getBoundingClientRect()
      return logo.right <= name.left && Math.abs((logo.top + logo.bottom) / 2 - (name.top + name.bottom) / 2) < 2
    })).toBe(true)
    expect(await company.locator('span').evaluate(node => {
      const text = node.firstChild
      return [...text.textContent.matchAll(/\S+/g)].every(word => {
        const range = document.createRange()
        range.setStart(text, word.index); range.setEnd(text, word.index + word[0].length)
        return range.getClientRects().length === 1
      })
    })).toBe(true)
    for (const badge of await table.locator('.flight-status').all()) expect(await badge.evaluate(node => {
      const text = document.createRange(); text.selectNodeContents(node)
      return node.getBoundingClientRect().width - text.getBoundingClientRect().width
    })).toBeLessThanOrEqual(30)
    const path = testInfo.outputPath(`airline-status-board-${width}.png`)
    await page.screenshot({ path, fullPage: true })
    await testInfo.attach(`airline-status-board-${width}`, { path, contentType: 'image/png' })
  }
})
