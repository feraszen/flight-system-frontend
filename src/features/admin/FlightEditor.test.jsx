import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import FlightEditor from './FlightEditor'

const lookups = { airlines: [{ id: 11, name: 'Air Canada', iataCode: 'AC' }, { id: 12, name: 'Emirates', iataCode: 'EK' }], aircraft: [{ id: 21, airlineId: 11, registrationNumber: 'DEMO-AC1', model: '737' }, { id: 22, airlineId: 12, registrationNumber: 'DEMO-EK1', model: 'A380' }], airports: [{ id: 31, iataCode: 'YYZ', name: 'Toronto' }, { id: 32, iataCode: 'DXB', name: 'Dubai' }], gates: [{ id: 41, airportId: 31, gateNumber: 'A1', terminal: '1' }, { id: 42, airportId: 32, gateNumber: 'B2', terminal: '3' }] }
const record = { id: 9, flightNumber: 'TEST01', airlineId: 11, aircraftId: 21, originAirportId: 31, destinationAirportId: 32, departureGateId: 41, arrivalGateId: 42, scheduledDeparture: '2030-01-01T10:00:00Z', scheduledArrival: '2030-01-01T12:00:00Z', status: 'SCHEDULED' }
it('filters aircraft and clears incompatible selection after airline change', () => {
  render(<FlightEditor record={record} lookups={lookups} onSave={vi.fn()} onCancel={vi.fn()} />)
  expect(screen.getByLabelText('Aircraft').querySelectorAll('option')).toHaveLength(2)
  fireEvent.change(screen.getByLabelText('Airline'), { target: { value: '12' } })
  expect(screen.getByLabelText('Aircraft')).toHaveValue('')
  expect(screen.getByLabelText('Aircraft')).toHaveTextContent('DEMO-EK1')
  expect(screen.getByLabelText('Aircraft')).not.toHaveTextContent('DEMO-AC1')
})
it('clears a gate when its airport changes and focuses invalid chronology', () => {
  render(<FlightEditor record={record} lookups={lookups} onSave={vi.fn()} onCancel={vi.fn()} />)
  fireEvent.change(screen.getByLabelText('Origin airport'), { target: { value: '32' } })
  expect(screen.getByLabelText('Departure gate (optional)')).toHaveValue('')
  fireEvent.change(screen.getByLabelText('Origin airport'), { target: { value: '31' } })
  fireEvent.change(screen.getByLabelText('Arrival (UTC)'), { target: { value: '2030-01-01T09:00' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save flight' }))
  expect(screen.getByText('Arrival must be after departure (UTC).')).toBeInTheDocument()
  expect(screen.getByLabelText('Arrival (UTC)')).toHaveFocus()
})
it('submits UTC and numeric ids, preserves drafts and disables duplicate saves', async () => {
  let reject
  const onSave = vi.fn().mockReturnValue(new Promise((resolve, fail) => { reject = fail }))
  render(<FlightEditor record={record} lookups={lookups} onSave={onSave} onCancel={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: 'Save flight' }))
  expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Cancel changes' })).toBeDisabled()
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ airlineId: 11, scheduledDeparture: '2030-01-01T10:00:00.000Z' }), 9)
  reject(Object.assign(new Error('Conflict'), { errors: { flightNumber: 'Already used' } }))
  await waitFor(() => expect(screen.getByText('Already used')).toBeInTheDocument())
  expect(screen.getByLabelText('Flight number')).toHaveValue('TEST01')
})
