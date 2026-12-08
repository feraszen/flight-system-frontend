import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import GateManagement from './GateManagement'

const row = { id: 17, gateNumber: 'A1', terminal: '1', airportId: 42, airportCode: 'YYZ' }
const airports = [{ id: 42, name: 'Pearson', iataCode: 'YYZ', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' }]
function setup(records = [row], locations = airports, overrides = {}) {
  const api = { list: vi.fn().mockResolvedValue(records), create: vi.fn().mockResolvedValue(row), update: vi.fn().mockResolvedValue(row), remove: vi.fn().mockResolvedValue(null), ...overrides }
  render(<GateManagement api={api} airportApi={{ list: vi.fn().mockResolvedValue(locations) }} />)
  return api
}
it('blocks creation until an airport exists', async () => {
  setup([], [])
  expect(await screen.findByText(/Create an airport before adding gates/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Add gate' })).toBeDisabled()
})
it('requires terminal and writes the actual numeric airport id', async () => {
  const api = setup()
  fireEvent.click(await screen.findByRole('button', { name: 'Edit YYZ / 1 / A1' }))
  fireEvent.change(screen.getByLabelText('Terminal'), { target: { value: '' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save gate' }))
  expect(await screen.findByText('Terminal is required.')).toBeInTheDocument()
  expect(api.update).not.toHaveBeenCalled()
  fireEvent.change(screen.getByLabelText('Terminal'), { target: { value: '2' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save gate' }))
  await waitFor(() => expect(api.update).toHaveBeenCalledWith(17, { gateNumber: 'A1', terminal: '2', airportId: 42 }))
})
it('retains gate draft and field error on rejected airport reassignment', async () => {
  setup([row], airports, { update: vi.fn().mockRejectedValue(Object.assign(new Error('Referenced gate'), { errors: { airportId: 'Cannot reassign' } })) })
  fireEvent.click(await screen.findByRole('button', { name: 'Edit YYZ / 1 / A1' }))
  fireEvent.click(screen.getByRole('button', { name: 'Save gate' }))
  expect(await screen.findByText('Cannot reassign')).toBeInTheDocument()
  expect(screen.getByLabelText('Gate number')).toHaveValue('A1')
})
it('preserves referenced gates after delete conflict', async () => {
  setup([row], airports, { remove: vi.fn().mockRejectedValue(new Error('Gate used by flight')) })
  fireEvent.click(await screen.findByRole('button', { name: 'Delete YYZ / 1 / A1' }))
  fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))
  expect(await screen.findByText('Gate used by flight')).toBeInTheDocument()
  expect(screen.getByText('A1')).toBeInTheDocument()
})
