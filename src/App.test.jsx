import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

const airports = [
  { id: 1, code: 'YYZ', name: 'Toronto Pearson International Airport' },
  { id: 2, code: 'DXB', name: 'Dubai International Airport' },
]

function renderApp(path = '/', loadAirports = vi.fn().mockResolvedValue(airports), loadFlights = vi.fn().mockResolvedValue([])) {
  render(<MemoryRouter initialEntries={[path]}><App loadAirports={loadAirports} loadFlights={loadFlights} /></MemoryRouter>)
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
    expect(await screen.findByText('No arrivals for this airport.')).toBeInTheDocument()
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
    expect(screen.getAllByText('Design preview')).toHaveLength(5)
  })

  it('handles unknown routes with a way back', () => {
    renderApp('/missing')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Return to arrivals' })).toHaveAttribute('href', '/')
  })
})

const fra = { id: 3, code: 'FRA', name: 'Frankfurt International Airport' }
const flightRecords = [
  { id: 1, departureAirport: airports[1], arrivalAirport: fra, aircraft: { id: 2, type: 'Airbus A380', airlineName: 'Emirates' } },
  { id: 2, departureAirport: fra, arrivalAirport: airports[0], aircraft: { id: 3, type: 'Airbus A350', airlineName: 'Lufthansa' } },
  { id: 3, departureAirport: airports[0], arrivalAirport: airports[1], aircraft: { id: 1, type: 'Boeing 737 MAX', airlineName: 'Air Canada' } },
  { id: 4, departureAirport: airports[1], arrivalAirport: airports[0], aircraft: { id: 2, type: 'Airbus A380', airlineName: 'Emirates' } },
]

describe('live flight board', () => {
  it('shows only arrivals at the selected airport and filters when the airport changes', async () => {
    const user = userEvent.setup()
    const loadFlights = vi.fn().mockResolvedValue(flightRecords)
    renderApp('/', vi.fn().mockResolvedValue([...airports, fra]), loadFlights)
    expect(await screen.findByRole('table', { name: 'Arrivals at YYZ' })).toBeInTheDocument()
    expect(screen.getByText('Record #2')).toBeInTheDocument()
    expect(screen.getByText('Record #4')).toBeInTheDocument()
    expect(screen.queryByText('Record #1')).not.toBeInTheDocument()
    expect(screen.queryByText('Record #3')).not.toBeInTheDocument()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Airport' }), '3')
    expect(screen.getByRole('table', { name: 'Arrivals at FRA' })).toBeInTheDocument()
    expect(screen.getByText('Record #1')).toBeInTheDocument()
    expect(screen.queryByText('Record #2')).not.toBeInTheDocument()
    expect(loadFlights).toHaveBeenCalledTimes(1)
  })

  it('shows departures separately and never invents flight numbers or schedules', async () => {
    renderApp('/departures', vi.fn().mockResolvedValue(airports), vi.fn().mockResolvedValue(flightRecords))
    expect(await screen.findByText('Record #3')).toBeInTheDocument()
    expect(screen.queryByText('Record #2')).not.toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'To' })).toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Time' })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Status' })).not.toBeInTheDocument()
  })

  it('keeps airport selection usable while flights are loading', async () => {
    renderApp('/', vi.fn().mockResolvedValue(airports), () => new Promise(() => {}))
    expect(await screen.findByText('Loading flights…')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Airport' })).toBeEnabled()
  })

  it('retries a flight failure independently of airports', async () => {
    const user = userEvent.setup()
    const loadFlights = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(flightRecords)
    renderApp('/', vi.fn().mockResolvedValue(airports), loadFlights)
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load flights')
    await user.click(screen.getByRole('button', { name: 'Retry flights' }))
    expect(await screen.findByText('Record #2')).toBeInTheDocument()
    expect(loadFlights).toHaveBeenCalledTimes(2)
  })

  it('refreshes changed flight data without reloading the page', async () => {
    const user = userEvent.setup()
    const loadFlights = vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce(flightRecords)
    renderApp('/', vi.fn().mockResolvedValue(airports), loadFlights)
    expect(await screen.findByText('No arrivals for this airport.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Refresh flights' }))
    expect(await screen.findByText('Record #4')).toBeInTheDocument()
  })
})
