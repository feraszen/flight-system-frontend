import { signInForTest } from './admin-auth-helper'
import { expect, test } from '@playwright/test'

test('aircraft uses actual airline ids and preserves drafts on reference conflicts', async ({ page }) => {
  const airlines = [{ id: 42, iataCode: 'AC', name: 'Air Canada', country: 'Canada' }, { id: 91, iataCode: 'EK', name: 'Emirates', country: 'United Arab Emirates' }]
  let records = [], rejectChange = true
  const writes = []
  await page.route('**/api/airlines', route => route.fulfill({ json: airlines }))
  await page.route('**/api/aircraft**', async route => {
    const request = route.request(), method = request.method()
    if (method === 'GET') return route.fulfill({ json: records })
    writes.push(method)
    if (method === 'DELETE') { records = []; return route.fulfill({ status: 204 }) }
    const values = request.postDataJSON()
    expect(values.capacity).toBe(180)
    expect(values.airlineId).toBe(42)
    expect(values.id).toBeUndefined()
    if (method === 'PUT' && rejectChange) { rejectChange = false; return route.fulfill({ status: 409, json: { message: 'Aircraft referenced by flight', errors: { airlineId: 'Cannot reassign' } } }) }
    const saved = { ...values, id: 27, airlineName: 'Air Canada' }
    records = [saved]
    return route.fulfill({ status: method === 'POST' ? 201 : 200, json: saved })
  })
  await page.goto('/management/aircraft'); await signInForTest(page)
  await page.getByRole('button', { name: 'Add aircraft' }).click()
  await page.getByRole('button', { name: 'Save aircraft' }).click()
  await expect(page.getByLabel('Registration number')).toBeFocused()
  expect(writes).toEqual([])
  for (const [label, value] of Object.entries({ 'Registration number': 'demo-test', Manufacturer: 'Boeing', Model: '737 MAX', 'Passenger capacity': '180' })) await page.getByLabel(label, { exact: true }).fill(value)
  await page.getByLabel('Airline', { exact: true }).selectOption('42')
  await page.getByRole('button', { name: 'Save aircraft' }).click()
  await expect(page.getByRole('rowheader', { name: 'DEMO-TEST' })).toBeVisible()
  await page.reload(); await signInForTest(page)
  await page.getByRole('button', { name: 'Edit DEMO-TEST' }).click()
  await page.getByLabel('Model', { exact: true }).fill('737 MAX Updated')
  await page.getByRole('button', { name: 'Save aircraft' }).click()
  await expect(page.getByText('Cannot reassign')).toBeVisible()
  await expect(page.getByLabel('Model', { exact: true })).toHaveValue('737 MAX Updated')
  await page.getByRole('button', { name: 'Save aircraft' }).click()
  await page.reload(); await signInForTest(page)
  await expect(page.getByText('Boeing / 737 MAX Updated', { exact: true })).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Delete DEMO-TEST' }).click()
  await page.getByRole('button', { name: 'Cancel deletion' }).click()
  expect(writes).toEqual(['POST', 'PUT', 'PUT'])
  await page.getByRole('button', { name: 'Delete DEMO-TEST' }).click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await page.reload(); await signInForTest(page)
  await expect(page.getByText('No aircraft yet. Add an aircraft to begin.')).toBeVisible()
  expect(writes).toEqual(['POST', 'PUT', 'PUT', 'DELETE'])
})
