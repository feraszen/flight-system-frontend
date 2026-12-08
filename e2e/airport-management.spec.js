import { signInForTest } from './admin-auth-helper'
import { expect, test } from '@playwright/test'

test('connected airport CRUD persists through reload and handles conflict without losing drafts', async ({ page }) => {
  let records = []
  const writes = []
  let rejectSave = true
  await page.route('**/api/airports**', async route => {
    const request = route.request(), method = request.method()
    const id = Number(new URL(request.url()).pathname.split('/').at(-1))
    if (method === 'GET') return route.fulfill({ json: records })
    writes.push(method)
    if (method === 'POST') {
      if (rejectSave) { rejectSave = false; return route.fulfill({ status: 409, json: { message: 'Duplicate code', errors: { iataCode: 'Code already used' } } }) }
      const created = { ...request.postDataJSON(), id: 7 }
      records.push(created)
      return route.fulfill({ status: 201, json: created })
    }
    if (method === 'PUT') {
      const updated = { ...request.postDataJSON(), id }
      records = records.map(row => row.id === id ? updated : row)
      return route.fulfill({ json: updated })
    }
    records = records.filter(row => row.id !== id)
    return route.fulfill({ status: 204 })
  })
  await page.goto('/management/airports'); await signInForTest(page)
  await page.getByRole('button', { name: 'Add airport' }).click()
  await page.getByRole('button', { name: 'Save airport' }).click()
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused()
  expect(writes).toEqual([])
  for (const [label, value] of Object.entries({ Name: 'Demo Airport', 'IATA code': 'zzz', City: 'Demo City', Country: 'Canada', 'Time zone': 'America/Toronto' })) await page.getByLabel(label, { exact: true }).fill(value)
  await page.getByRole('button', { name: 'Save airport' }).click()
  await expect(page.getByText('Code already used')).toBeVisible()
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Demo Airport')
  await page.getByRole('button', { name: 'Save airport' }).click()
  await expect(page.getByRole('cell', { name: 'Demo Airport', exact: true })).toBeVisible()
  await page.reload(); await signInForTest(page)
  await page.getByRole('button', { name: 'Edit ZZZ' }).click()
  await page.getByLabel('Name', { exact: true }).fill('Updated Demo')
  await page.getByRole('button', { name: 'Save airport' }).click()
  await expect(page.getByRole('cell', { name: 'Updated Demo', exact: true })).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Delete ZZZ' }).click()
  await page.getByRole('button', { name: 'Cancel deletion' }).click()
  expect(writes).toEqual(['POST', 'POST', 'PUT'])
  await page.getByRole('button', { name: 'Delete ZZZ' }).click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(page.getByText('No airports yet. Add an airport to begin.')).toBeVisible()
  await page.reload(); await signInForTest(page)
  await expect(page.getByText('No airports yet. Add an airport to begin.')).toBeVisible()
  expect(writes).toEqual(['POST', 'POST', 'PUT', 'DELETE'])
})
