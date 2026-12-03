import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

const airports = [
  { id: 1, code: 'YYZ', name: 'Toronto Pearson International Airport' },
  { id: 2, code: 'DXB', name: 'Dubai International Airport' },
]

function renderApp(path = '/', loadAirports = vi.fn().mockResolvedValue(airports)) {
  render(<MemoryRouter initialEntries={[path]}><App loadAirports={loadAirports} /></MemoryRouter>)
  return loadAirports
}

describe('application foundation', () => {
  it('loads airports and lets the passenger select their airport', async () => {
    const user = userEvent.setup()
    const loadAirports = renderApp()
    const selector = await screen.findByRole('combobox', { name: 'Airport' })
    expect(loadAirports).toHaveBeenCalledWith(expect.any(AbortSignal))
    await user.selectOptions(selector, '2')
    expect(screen.getByRole('heading', { name: 'DXB · Arrivals' })).toBeInTheDocument()
    expect(screen.getByText('Flight information is not connected yet.')).toBeInTheDocument()
  })

  it('shows loading without inventing airport or flight records', () => {
    renderApp('/', () => new Promise(() => {}))
    expect(screen.getByRole('status')).toHaveTextContent('Loading airports')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('explains a failed connection and retries it', async () => {
    const user = userEvent.setup()
    const loadAirports = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(airports)
    renderApp('/', loadAirports)
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load airports')
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('combobox', { name: 'Airport' })).toBeInTheDocument()
    expect(loadAirports).toHaveBeenCalledTimes(2)
  })

  it('shows an empty state for an empty airport response', async () => {
    renderApp('/', vi.fn().mockResolvedValue([]))
    expect(await screen.findByText('No airports available.')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('supports a departures deep link', async () => {
    renderApp('/departures')
    expect(await screen.findByRole('heading', { name: 'YYZ · Departures' })).toBeInTheDocument()
  })

  it('shows administration scope without claiming CRUD is implemented', () => {
    renderApp('/admin')
    expect(screen.getByRole('heading', { name: 'Administration' })).toBeInTheDocument()
    for (const entity of ['Airports', 'Airlines', 'Aircraft', 'Gates', 'Flights']) {
      expect(screen.getByRole('heading', { name: entity })).toBeInTheDocument()
    }
    expect(screen.getAllByText('Planned')).toHaveLength(5)
  })

  it('handles unknown routes with a way back', () => {
    renderApp('/missing')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Return to arrivals' })).toHaveAttribute('href', '/')
  })
})
