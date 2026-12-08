import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import AdminDesignPreview from './AdminDesignPreview'

const airport = { id: 1, name: 'Toronto Pearson', iataCode: 'YYZ', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' }
it('uses snapshot counts and clearly identifies local-only changes', async () => {
  const loaders = Object.fromEntries(['airports', 'airlines', 'aircraft', 'gates', 'flights'].map(key => [key, vi.fn().mockResolvedValue(key === 'airports' ? [airport] : [])]))
  render(<MemoryRouter initialEntries={['/preview/admin-design']}><AdminDesignPreview loaders={loaders} /></MemoryRouter>)
  expect(await screen.findByText('API snapshot loaded')).toBeInTheDocument()
  expect(screen.getByText(/Edits stay in this preview/)).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Airport count' })).toHaveTextContent('1')
  expect(screen.getByText('Toronto Pearson')).toBeInTheDocument()
})
it('shows unavailable counts on failure without substituting fabricated numbers', async () => {
  const loaders = Object.fromEntries(['airports', 'airlines', 'aircraft', 'gates', 'flights'].map(key => [key, vi.fn().mockRejectedValue(new Error('Offline'))]))
  render(<MemoryRouter><AdminDesignPreview loaders={loaders} /></MemoryRouter>)
  expect(await screen.findByText(/Some source data is unavailable/)).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Airport count' })).toHaveTextContent('Unavailable')
})

it.each(['airlines', 'aircraft', 'gates', 'flights'])('opens the %s design locally without connected management navigation', async resource => {
  const loaders = Object.fromEntries(['airports', 'airlines', 'aircraft', 'gates', 'flights'].map(key => [key, vi.fn().mockResolvedValue(key === 'airports' ? [airport] : [])]))
  render(<MemoryRouter initialEntries={[`/preview/admin-design/${resource}`]}><AdminDesignPreview loaders={loaders} /></MemoryRouter>)
  await screen.findByText('API snapshot loaded')
  expect(await screen.findByRole('heading', { name: `Manage ${resource}` })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: new RegExp(`^.*${resource[0].toUpperCase() + resource.slice(1)}$`) })).toHaveAttribute('href', `/preview/admin-design/${resource}`)
})
