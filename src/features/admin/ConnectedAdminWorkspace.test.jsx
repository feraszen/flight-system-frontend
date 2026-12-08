import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import ConnectedAdminWorkspace from './ConnectedAdminWorkspace'

it('shows read-only API counts and explicitly identifies real connected writes', async () => {
  const loaders = Object.fromEntries(['airports', 'airlines', 'aircraft', 'gates', 'flights'].map(key => [key, vi.fn().mockResolvedValue([])]))
  render(<MemoryRouter initialEntries={['/preview/management/airports']}><ConnectedAdminWorkspace loaders={loaders}><h1>Manage airports</h1></ConnectedAdminWorkspace></MemoryRouter>)
  expect(await screen.findByText('API snapshot loaded')).toBeInTheDocument()
  expect(screen.getByText(/Changes are saved to the configured API/)).toBeInTheDocument()
  expect(screen.queryByText('Interactive design preview')).not.toBeInTheDocument()
  expect(screen.getByRole('navigation', { name: 'Management navigation' })).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Airport count' })).toHaveTextContent('0')
})
it('does not replace failed API counts with invented zeros', async () => {
  const loaders = Object.fromEntries(['airports', 'airlines', 'aircraft', 'gates', 'flights'].map(key => [key, vi.fn().mockRejectedValue(new Error('Offline'))]))
  render(<MemoryRouter><ConnectedAdminWorkspace loaders={loaders} /></MemoryRouter>)
  expect(await screen.findByText('Some source data is unavailable')).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Airport count' })).toHaveTextContent('Unavailable')
})
