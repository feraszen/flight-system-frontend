import { expect, test } from '@playwright/test'

test('all five proposed forms work as responsive, network-isolated wireframes', async ({ page }, testInfo) => {
  const apiRequests = [], errors = []
  page.on('request', req => { if (new URL(req.url()).pathname.startsWith('/api/')) apiRequests.push(req.method()) })
  page.on('pageerror', error => errors.push(error.message))
  const cases = [
    ['airports', 'airport', ['Name', 'IATA code', 'City', 'Country', 'Time zone']],
    ['airlines', 'airline', ['Name', 'Airline code', 'Country']],
    ['aircraft', 'aircraft', ['Registration', 'Type / model', 'Passenger capacity', 'Airline']],
    ['gates', 'gate', ['Gate code', 'Airport', 'Terminal (optional)']],
    ['flights', 'flight', ['Flight number', 'Aircraft', 'Departure airport', 'Arrival airport', 'Departure gate (optional)', 'Arrival gate (optional)', 'Departure (UTC)', 'Arrival (UTC)', 'Status']],
  ]
  for (const [entity, singular, labels] of cases) {
    await page.goto(`/admin/${entity}`)
    await expect(page.getByLabel('Design preview')).toContainText('Sample records only')
    await page.getByRole('button', { name: `Add ${singular}`, exact: true }).click()
    for (const label of labels) await expect(page.getByLabel(label, { exact: true })).toBeVisible()
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      if ((entity === 'airports' && width === 1280) || (entity === 'flights' && width === 390)) {
        const path = testInfo.outputPath(`admin-${entity}-${width}.png`)
        await page.screenshot({ path, fullPage: true })
        await testInfo.attach(`${entity}-${width}`, { path, contentType: 'image/png' })
      }
    }
    await page.getByRole('button', { name: 'Cancel changes' }).click()
    await expect(page.getByRole('button', { name: `Add ${singular}`, exact: true })).toBeFocused()
  }
  expect(apiRequests).toEqual([])
  expect(errors).toEqual([])
})

test('sample CRUD, rejected save and reset never call the API', async ({ page }) => {
  const requests = []
  page.on('request', req => { if (new URL(req.url()).pathname.startsWith('/api/')) requests.push(req.method()) })
  await page.goto('/admin/airlines')
  await page.getByRole('button', { name: 'Add airline', exact: true }).click()
  await page.getByRole('button', { name: 'Preview changes' }).click()
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused()
  await page.getByLabel('Name', { exact: true }).fill('Preview Test Airline')
  await page.getByLabel('Airline code', { exact: true }).fill('ZZ')
  await page.getByLabel('Country', { exact: true }).fill('Test Country')
  await page.getByText('Review states', { exact: true }).click()
  await page.getByLabel('Save outcome').selectOption('error')
  await page.getByRole('button', { name: 'Preview changes' }).click()
  await expect(page.getByRole('alert')).toContainText('Preview save failed')
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Preview Test Airline')
  await page.getByLabel('Save outcome').selectOption('success')
  await page.getByRole('button', { name: 'Preview changes' }).click()
  await expect(page.getByRole('status')).toContainText('Preview record added')
  await page.getByRole('button', { name: 'Edit ZZ — Preview Test Airline', exact: true }).click()
  await page.getByLabel('Name', { exact: true }).fill('Updated Preview Airline')
  await page.getByRole('button', { name: 'Preview changes' }).click()
  await page.getByRole('button', { name: 'Delete ZZ — Updated Preview Airline', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Cancel deletion' })).toBeFocused()
  await page.getByRole('button', { name: 'Cancel deletion' }).click()
  await expect(page.getByRole('button', { name: 'Delete ZZ — Updated Preview Airline', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Delete ZZ — Updated Preview Airline', exact: true }).click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(page.getByRole('button', { name: 'Edit ZZ — Updated Preview Airline', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Edit AC — Air Canada', exact: true }).click()
  await page.getByLabel('Name', { exact: true }).fill('Temporary Preview Name')
  await page.getByRole('button', { name: 'Preview changes' }).click()
  await page.getByRole('button', { name: 'Reset sample data' }).click()
  await expect(page.getByRole('button', { name: 'Edit AC — Air Canada', exact: true })).toBeVisible()
  expect(requests).toEqual([])
})

test('flight design enforces chronology and compatible gates', async ({ page }) => {
  await page.goto('/admin/flights')
  await page.getByRole('button', { name: 'Edit DEMO101', exact: true }).click()
  await page.getByLabel('Departure airport', { exact: true }).selectOption('1')
  await expect(page.getByLabel('Departure gate (optional)', { exact: true })).toHaveValue('')
  await page.getByLabel('Departure gate (optional)', { exact: true }).selectOption('1')
  await page.getByLabel('Arrival (UTC)', { exact: true }).fill('2029-01-01T12:00')
  await page.getByRole('button', { name: 'Preview changes' }).click()
  await expect(page.getByText('Arrival must be after departure (UTC).', { exact: true })).toBeVisible()
  await page.getByLabel('Arrival (UTC)', { exact: true }).fill('2030-01-01T18:00')
  await page.getByRole('button', { name: 'Preview changes' }).click()
  await expect(page.getByRole('status')).toContainText('Preview record updated')
  await page.reload()
  await page.getByRole('button', { name: 'Edit DEMO101', exact: true }).click()
  await expect(page.getByLabel('Departure airport', { exact: true })).toHaveValue('2')
})
