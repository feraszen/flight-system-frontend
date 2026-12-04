import { signInForTest } from './admin-auth-helper'
import { expect, test } from '@playwright/test'

test('gate CRUD uses numeric airport ids and keeps referenced gates on conflict', async ({ page }) => {
  const airports = [{ id: 42, name: 'Pearson', iataCode: 'YYZ', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' }]
  let records = [], rejectDelete = true
  const writes = []
  await page.route('**/api/airports', route => route.fulfill({ json: airports }))
  await page.route('**/api/gates**', async route => {
    const request = route.request(), method = request.method()
    if (method === 'GET') return route.fulfill({ json: records })
    writes.push(method)
    if (method === 'DELETE') {
      if (rejectDelete) { rejectDelete = false; return route.fulfill({ status: 409, json: { message: 'Gate referenced by flight', errors: {} } }) }
      records = []; return route.fulfill({ status: 204 })
    }
    const values = request.postDataJSON()
    expect(values.airportId).toBe(42)
    expect(Object.keys(values).sort()).toEqual(['airportId', 'gateNumber', 'terminal'])
    records = [{ ...values, id: 17, airportCode: 'YYZ' }]
    return route.fulfill({ status: method === 'POST' ? 201 : 200, json: records[0] })
  })
  await page.goto('/management/gates'); await signInForTest(page)
  await page.getByRole('button', { name: 'Add gate', exact: true }).click()
  await page.getByRole('button', { name: 'Save gate' }).click()
  await expect(page.getByLabel('Gate number', { exact: true })).toBeFocused()
  expect(writes).toEqual([])
  await page.getByLabel('Gate number', { exact: true }).fill('test1')
  await page.getByLabel('Terminal', { exact: true }).fill('1')
  await page.getByLabel('Airport', { exact: true }).selectOption('42')
  await page.getByRole('button', { name: 'Save gate' }).click()
  await page.reload(); await signInForTest(page)
  await page.getByRole('button', { name: 'Edit YYZ / 1 / TEST1' }).click()
  await page.getByLabel('Terminal', { exact: true }).fill('2')
  await page.getByRole('button', { name: 'Save gate' }).click()
  await page.reload(); await signInForTest(page)
  await expect(page.getByRole('button', { name: 'Edit YYZ / 2 / TEST1' })).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Delete YYZ / 2 / TEST1' }).click()
  await page.getByRole('button', { name: 'Cancel deletion' }).click()
  expect(writes).toEqual(['POST', 'PUT'])
  await page.getByRole('button', { name: 'Delete YYZ / 2 / TEST1' }).click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(page.getByText('Gate referenced by flight', { exact: true })).toBeVisible()
  await expect(page.getByRole('rowheader', { name: 'TEST1' })).toBeVisible()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await page.reload(); await signInForTest(page)
  await expect(page.getByText('No gates yet. Add a gate to begin.')).toBeVisible()
})
