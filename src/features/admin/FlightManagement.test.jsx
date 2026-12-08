import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import FlightManagement from './FlightManagement'

it('requires prerequisite records before creating flights', async () => {
  const api = { list: vi.fn().mockResolvedValue([]) }
  const sources = Object.fromEntries(['airports', 'airlines', 'aircraft', 'gates'].map(key => [key, { list: vi.fn().mockResolvedValue([]) }]))
  render(<FlightManagement api={api} sources={sources} />)
  expect(await screen.findByText(/Create at least two airports/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Add flight' })).toBeDisabled()
})
it('shows a lookup failure instead of fabricated choices', async () => {
  const api = { list: vi.fn().mockResolvedValue([]) }
  const sources = Object.fromEntries(['airports', 'airlines', 'aircraft', 'gates'].map(key => [key, { list: vi.fn().mockRejectedValue(new Error('Lookup unavailable')) }]))
  render(<FlightManagement api={api} sources={sources} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Lookup unavailable')
  expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
})
