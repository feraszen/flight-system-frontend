import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AircraftManagement from './AircraftManagement'

const row = { id: 12, registrationNumber: 'DEMO-001', manufacturer: 'Airbus', model: 'A320', capacity: 150, airlineId: 42, airlineName: 'Air Canada' }
const airlines = [{ id: 42, name: 'Air Canada', iataCode: 'AC', country: 'Canada' }]
function setup(records = [row], companies = airlines, overrides = {}) {
  const api = { list: vi.fn().mockResolvedValue(records), create: vi.fn().mockResolvedValue(row), update: vi.fn().mockResolvedValue(row), remove: vi.fn().mockResolvedValue(null), ...overrides }
  const airlineApi = { list: vi.fn().mockResolvedValue(companies) }
  render(<AircraftManagement api={api} airlineApi={airlineApi} />)
  return { api, airlineApi }
}
describe('connected aircraft management', () => {
  it('does not connect without explicit configuration', () => {
    render(<AircraftManagement api={null} airlineApi={null} />)
    expect(screen.getByText(/VITE_ADMIN_API_BASE_URL/)).toBeInTheDocument()
  })
  it('requires existing airlines before creating aircraft', async () => {
    setup([], [])
    expect(await screen.findByText(/Create an airline before adding aircraft/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add aircraft' })).toBeDisabled()
  })
  it('validates capacity and saves a numeric selected airline id', async () => {
    const { api } = setup()
    fireEvent.click(await screen.findByRole('button', { name: 'Edit DEMO-001' }))
    fireEvent.change(screen.getByLabelText('Passenger capacity'), { target: { value: '1.5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save aircraft' }))
    expect(await screen.findByText('Capacity must be a positive whole number.')).toBeInTheDocument()
    expect(api.update).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Passenger capacity'), { target: { value: '180' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save aircraft' }))
    await waitFor(() => expect(api.update).toHaveBeenCalledWith(12, expect.objectContaining({ capacity: 180, airlineId: 42 })))
  })
  it('retains draft when the backend rejects airline reassignment', async () => {
    setup([row], airlines, { update: vi.fn().mockRejectedValue(Object.assign(new Error('Cannot reassign referenced aircraft'), { errors: { airlineId: 'Referenced by flight' } })) })
    fireEvent.click(await screen.findByRole('button', { name: 'Edit DEMO-001' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save aircraft' }))
    expect(await screen.findByText('Referenced by flight')).toBeInTheDocument()
    expect(screen.getByLabelText('Registration number')).toHaveValue('DEMO-001')
  })
  it('keeps the row when deletion conflicts', async () => {
    setup([row], airlines, { remove: vi.fn().mockRejectedValue(new Error('Aircraft referenced by flight')) })
    fireEvent.click(await screen.findByRole('button', { name: 'Delete DEMO-001' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))
    expect(await screen.findByText('Aircraft referenced by flight')).toBeInTheDocument()
    expect(screen.getByText('DEMO-001')).toBeInTheDocument()
  })
})
