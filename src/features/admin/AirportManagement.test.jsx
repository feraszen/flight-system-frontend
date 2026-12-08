import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AirportManagement from './AirportManagement'

const row = { id: 1, name: 'Pearson', iataCode: 'YYZ', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' }
const setup = (overrides = {}) => {
  const api = { list: vi.fn().mockResolvedValue([row]), create: vi.fn().mockResolvedValue({ ...row, id: 2 }), update: vi.fn().mockResolvedValue(row), remove: vi.fn().mockResolvedValue(null), ...overrides }
  render(<AirportManagement api={api} />)
  return api
}
describe('connected airport management', () => {
  it('does not connect without explicit final API configuration', () => {
    render(<AirportManagement api={null} />)
    expect(screen.getByText(/VITE_ADMIN_API_BASE_URL/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add airport' })).not.toBeInTheDocument()
  })
  it('loads records and retries a failed read', async () => {
    const api = setup({ list: vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValue([row]) })
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Pearson')).toBeInTheDocument()
    expect(api.list).toHaveBeenCalledTimes(2)
  })
  it('validates, retains rejected drafts, and updates with contract fields', async () => {
    const api = setup({ update: vi.fn().mockRejectedValueOnce(Object.assign(new Error('Validation failed'), { errors: { iataCode: 'Already used' } })).mockResolvedValue({ ...row, name: 'Updated Pearson' }) })
    fireEvent.click(await screen.findByRole('button', { name: 'Edit YYZ' }))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Updated Pearson' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save airport' }))
    expect(await screen.findByText('Already used')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Updated Pearson')
    fireEvent.click(screen.getByRole('button', { name: 'Save airport' }))
    await waitFor(() => expect(screen.queryByLabelText('Name')).not.toBeInTheDocument())
    expect(api.update).toHaveBeenLastCalledWith(1, expect.objectContaining({ iataCode: 'YYZ', timezone: 'America/Toronto' }))
  })
  it('requires delete confirmation and retains referenced records after 409', async () => {
    const api = setup({ remove: vi.fn().mockRejectedValue(Object.assign(new Error('Airport referenced by gate'), { status: 409 })) })
    fireEvent.click(await screen.findByRole('button', { name: 'Delete YYZ' }))
    expect(api.remove).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))
    expect(await screen.findByText(/Airport referenced by gate/)).toBeInTheDocument()
    expect(screen.getByText('Pearson')).toBeInTheDocument()
  })
  it('prevents duplicate saves and keeps the active draft while a write is pending', async () => {
    let finish
    const pending = new Promise(resolve => { finish = resolve })
    const api = setup({ update: vi.fn().mockReturnValue(pending) })
    fireEvent.click(await screen.findByRole('button', { name: 'Edit YYZ' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save airport' }))
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Add airport' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel changes' })).toBeDisabled()
    expect(api.update).toHaveBeenCalledTimes(1)
    finish(row)
    await waitFor(() => expect(screen.queryByLabelText('Name')).not.toBeInTheDocument())
  })
})
