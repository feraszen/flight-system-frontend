import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { finalAirports, finalFlights } from './test/final-flight-fixtures'

const airports = finalAirports.slice(0, 2)

function renderApp(path = '/arrivals', loadAirports = vi.fn().mockResolvedValue(airports), loadFlights = vi.fn().mockResolvedValue([])) {
  render(<MemoryRouter initialEntries={[path]}><App loadAirports={loadAirports} loadFlights={loadFlights} loadWeather={vi.fn().mockResolvedValue(['Test forecast'])} /></MemoryRouter>)
  return loadAirports
}

describe('application foundation', () => {
  it('loads airports and lets the passenger select their airport', async () => {
    const user = userEvent.setup()
    const loadAirports = renderApp()
    const selector = await within(screen.getByRole('main')).findByRole('combobox', { name: 'Airport' })
    expect(loadAirports).toHaveBeenCalledWith(expect.any(AbortSignal))
    await user.selectOptions(selector, '2')
    expect(within(screen.getByRole('main')).getByRole('heading', { name: 'DXB · Arrivals' })).toBeInTheDocument()
    expect(await within(screen.getByRole('main')).findByText('No arrivals for this airport.')).toBeInTheDocument()
  })

  it('shows loading without inventing airport or flight records', () => {
    renderApp('/arrivals', () => new Promise(() => {}))
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Loading airports')
    expect(within(screen.getByRole('main')).queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('explains a failed connection and retries it', async () => {
    const user = userEvent.setup()
    const loadAirports = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(airports)
    renderApp('/arrivals', loadAirports)
    expect(await within(screen.getByRole('main')).findByRole('alert')).toHaveTextContent('Unable to load airports')
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Try again' }))
    expect(await within(screen.getByRole('main')).findByRole('combobox', { name: 'Airport' })).toBeInTheDocument()
    expect(loadAirports).toHaveBeenCalledTimes(2)
  })

  it('shows an empty state for an empty airport response', async () => {
    renderApp('/arrivals', vi.fn().mockResolvedValue([]))
    expect(await within(screen.getByRole('main')).findByText('No airports available.')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('supports a departures deep link', async () => {
    renderApp('/departures')
    expect(await within(screen.getByRole('main')).findByRole('heading', { name: 'YYZ · Departures' })).toBeInTheDocument()
  })

  it('shows administration scope without claiming CRUD is implemented', () => {
    renderApp('/admin')
    expect(within(screen.getByRole('main')).getByRole('heading', { name: 'Administration' })).toBeInTheDocument()
    for (const entity of ['Airports', 'Airlines', 'Aircraft', 'Gates', 'Flights']) {
      expect(within(screen.getByRole('main')).getByRole('heading', { name: entity })).toBeInTheDocument()
    }
    expect(within(screen.getByRole('main')).getAllByText('Design preview')).toHaveLength(5)
  })

  it('handles unknown routes with a way back', () => {
    renderApp('/missing')
    expect(within(screen.getByRole('main')).getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Return Home' })).toHaveAttribute('href', '/')
  })
})

const fra = finalAirports[2]
const flightRecords = finalFlights

describe('live flight board', () => {
  it.each([
    ['/arrivals', '1', 2], ['/arrivals', '2', 1], ['/arrivals', '3', 1],
    ['/departures', '1', 1], ['/departures', '2', 2], ['/departures', '3', 1],
  ])('filters final records for %s airport %s', async (path, id, count) => {
    const user = userEvent.setup()
    renderApp(path, vi.fn().mockResolvedValue(finalAirports), vi.fn().mockResolvedValue(finalFlights))
    await within(screen.getByRole('main')).findByRole('table')
    await user.selectOptions(within(screen.getByRole('main')).getByRole('combobox', { name: 'Airport' }), id)
    expect(within(screen.getByRole('main')).getAllByRole('rowheader')).toHaveLength(count)
  })
  it('orders schedules and displays UTC, status and unassigned gates', async () => {
    renderApp('/arrivals', vi.fn().mockResolvedValue(finalAirports), vi.fn().mockResolvedValue([...finalFlights].reverse()))
    await within(screen.getByRole('main')).findByRole('table')
    expect(within(screen.getByRole('main')).getAllByRole('rowheader').map(row => row.textContent)).toEqual(['DEMO102', 'DEMO104'])
    expect(within(screen.getByRole('main')).getByText('2030-01-02 17:00 UTC')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('DELAYED')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('Unassigned')).toBeInTheDocument()
  })
  it('shows only arrivals at the selected airport and filters when the airport changes', async () => {
    const user = userEvent.setup()
    const loadFlights = vi.fn().mockResolvedValue(flightRecords)
    renderApp('/arrivals', vi.fn().mockResolvedValue([...airports, fra]), loadFlights)
    expect(await within(screen.getByRole('main')).findByRole('table', { name: 'Arrivals at YYZ' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('DEMO102')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('DEMO104')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).queryByText('DEMO101')).not.toBeInTheDocument()
    expect(within(screen.getByRole('main')).queryByText('DEMO103')).not.toBeInTheDocument()
    await user.selectOptions(within(screen.getByRole('main')).getByRole('combobox', { name: 'Airport' }), '3')
    expect(within(screen.getByRole('main')).getByRole('table', { name: 'Arrivals at FRA' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText('DEMO101')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).queryByText('DEMO102')).not.toBeInTheDocument()
    expect(loadFlights).toHaveBeenCalledTimes(2)
  })

  it('shows final departure flight numbers, schedules and statuses', async () => {
    renderApp('/departures', vi.fn().mockResolvedValue(airports), vi.fn().mockResolvedValue(flightRecords))
    expect(await within(screen.getByRole('main')).findByText('DEMO103')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).queryByText('DEMO102')).not.toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByRole('columnheader', { name: 'To' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByRole('columnheader', { name: 'Scheduled (UTC)' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByRole('columnheader', { name: 'Status' })).toBeInTheDocument()
  })

  it('keeps airport selection usable while flights are loading', async () => {
    renderApp('/arrivals', vi.fn().mockResolvedValue(airports), () => new Promise(() => {}))
    expect(await within(screen.getByRole('main')).findByText('Loading flights…')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByRole('combobox', { name: 'Airport' })).toBeEnabled()
  })

  it('retries a flight failure independently of airports', async () => {
    const user = userEvent.setup()
    const loadFlights = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockRejectedValueOnce(new Error('Offline')).mockResolvedValue(flightRecords)
    renderApp('/arrivals', vi.fn().mockResolvedValue(airports), loadFlights)
    expect(await within(screen.getByRole('main')).findByRole('alert')).toHaveTextContent('Unable to load flights')
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Retry flights' }))
    expect(await within(screen.getByRole('main')).findByText('DEMO102')).toBeInTheDocument()
    expect(loadFlights).toHaveBeenCalledTimes(3)
  })

  it('refreshes changed flight data without reloading the page', async () => {
    const user = userEvent.setup()
    const loadFlights = vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValue(flightRecords)
    renderApp('/arrivals', vi.fn().mockResolvedValue(airports), loadFlights)
    expect(await within(screen.getByRole('main')).findByText('No arrivals for this airport.')).toBeInTheDocument()
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Refresh flights' }))
    expect(await within(screen.getByRole('main')).findByText('DEMO104')).toBeInTheDocument()
  })
})
