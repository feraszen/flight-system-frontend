import { signInForTest } from './admin-auth-helper'
import { expect, test } from '@playwright/test'

test('flight CRUD validates relationships and UTC, recovers conflicts and persists through reload', async ({ page }) => {
  const airlines = [{ id: 11, name: 'Air Canada', iataCode: 'AC', country: 'Canada' }, { id: 12, name: 'Emirates', iataCode: 'EK', country: 'UAE' }]
  const aircraft = [{ id: 21, registrationNumber: 'DEMO-AC1', manufacturer: 'Boeing', model: '737', capacity: 180, airlineId: 11, airlineName: 'Air Canada' }, { id: 22, registrationNumber: 'DEMO-EK1', manufacturer: 'Airbus', model: 'A380', capacity: 500, airlineId: 12, airlineName: 'Emirates' }]
  const airports = [{ id: 31, name: 'Toronto', iataCode: 'YYZ', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' }, { id: 32, name: 'Dubai', iataCode: 'DXB', city: 'Dubai', country: 'UAE', timezone: 'Asia/Dubai' }]
  const gates = [{ id: 41, airportId: 31, airportCode: 'YYZ', gateNumber: 'A1', terminal: '1' }, { id: 42, airportId: 32, airportCode: 'DXB', gateNumber: 'B2', terminal: '3' }]
  let records = [], rejectCreate = true
  const writes = [], errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const [resource, json] of Object.entries({ airlines, aircraft, airports, gates })) await page.route(`**/api/${resource}`, route => route.fulfill({ json }))
  await page.route('**/api/flights**', async route => {
    const request = route.request(), method = request.method()
    if (method === 'GET') return route.fulfill({ json: records })
    writes.push(method)
    if (method === 'DELETE') { records = []; return route.fulfill({ status: 204 }) }
    const values = request.postDataJSON()
    expect(values.airlineId).toBe(11); expect(values.aircraftId).toBe(21)
    expect(values.originAirportId).toBe(31); expect(values.destinationAirportId).toBe(32)
    expect(values.departureGateId).toBe(41); expect(values.arrivalGateId).toBe(42)
    expect(values.scheduledDeparture).toBe('2030-01-01T10:00:00.000Z')
    expect(values.scheduledArrival).toBe('2030-01-01T12:00:00.000Z')
    expect(Object.keys(values)).toHaveLength(10)
    if (method === 'POST' && rejectCreate) { rejectCreate = false; return route.fulfill({ status: 409, json: { message: 'Duplicate flight', errors: { flightNumber: 'Flight already exists' } } }) }
    records = [{ ...values, id: 9, airlineName: 'Air Canada', aircraftModel: '737', originAirportCode: 'YYZ', destinationAirportCode: 'DXB', departureGateNumber: 'A1', arrivalGateNumber: 'B2' }]
    return route.fulfill({ status: method === 'POST' ? 201 : 200, json: records[0] })
  })
  await page.goto('/management/flights'); await signInForTest(page)
  await page.getByRole('button', { name: 'Add flight', exact: true }).click()
  await page.getByLabel('Flight number', { exact: true }).fill('test01')
  await page.getByLabel('Airline', { exact: true }).selectOption('11')
  await page.getByLabel('Aircraft', { exact: true }).selectOption('21')
  await page.getByLabel('Airline', { exact: true }).selectOption('12')
  await expect(page.getByLabel('Aircraft', { exact: true })).toHaveValue('')
  await expect(page.getByLabel('Aircraft', { exact: true })).not.toContainText('DEMO-AC1')
  await page.getByLabel('Airline', { exact: true }).selectOption('11')
  await page.getByLabel('Aircraft', { exact: true }).selectOption('21')
  await page.getByLabel('Origin airport').selectOption('31')
  await page.getByLabel('Destination airport').selectOption('32')
  await page.getByLabel('Departure gate (optional)').selectOption('41')
  await page.getByLabel('Arrival gate (optional)').selectOption('42')
  await page.getByLabel('Origin airport').selectOption('32')
  await expect(page.getByLabel('Departure gate (optional)')).toHaveValue('')
  await page.getByLabel('Origin airport').selectOption('31')
  await page.getByLabel('Departure gate (optional)').selectOption('41')
  await page.getByLabel('Departure (UTC)').fill('2030-01-01T10:00')
  await page.getByLabel('Arrival (UTC)').fill('2030-01-01T09:00')
  await page.getByRole('button', { name: 'Save flight' }).click()
  await expect(page.getByText('Arrival must be after departure (UTC).')).toBeVisible()
  expect(writes).toEqual([])
  await page.getByLabel('Arrival (UTC)').fill('2030-01-01T12:00')
  await page.getByRole('button', { name: 'Save flight' }).click()
  await expect(page.getByText('Flight already exists')).toBeVisible()
  await expect(page.getByLabel('Flight number', { exact: true })).toHaveValue('test01')
  await page.getByRole('button', { name: 'Save flight' }).click()
  await expect(page.getByRole('rowheader', { name: 'TEST01' })).toBeVisible()
  await page.reload(); await signInForTest(page)
  await page.getByRole('button', { name: 'Edit TEST01' }).click()
  await page.getByLabel('Status', { exact: true }).selectOption('BOARDING')
  await page.getByRole('button', { name: 'Save flight' }).click()
  await page.reload(); await signInForTest(page)
  await expect(page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'TEST01' }) }).locator('[data-flight-status="BOARDING"]')).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Delete TEST01' }).click()
  await page.getByRole('button', { name: 'Cancel deletion' }).click()
  expect(writes).toEqual(['POST', 'POST', 'PUT'])
  await page.getByRole('button', { name: 'Delete TEST01' }).click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await page.reload(); await signInForTest(page)
  await expect(page.getByText('No flights yet. Add a flight to begin.')).toBeVisible()
  expect(errors).toEqual([])
})
