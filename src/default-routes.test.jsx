import { render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import App from './App'

function Location() { const { pathname, search, hash } = useLocation(); return <output aria-label="Current route">{pathname}{search}{hash}</output> }
function open(path) { return render(<MemoryRouter initialEntries={[path]}><App loadAirports={vi.fn().mockResolvedValue([])} loadFlights={vi.fn().mockResolvedValue([])} loadWeather={vi.fn().mockResolvedValue(['Test forecast'])} /><Location /></MemoryRouter>) }
it('serves approved green Home at the deployed root with canonical navigation', () => {
  open('/')
  expect(screen.getByRole('heading', { name: /Your airport network/ })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', '/')
  expect(screen.getByRole('link', { name: 'Arrivals', exact: true })).toHaveAttribute('href', '/arrivals')
  expect(screen.getByRole('link', { name: 'Administration', exact: true })).toHaveAttribute('href', '/management/airports')
  expect(screen.queryByText('DESIGN PREVIEW', { exact: true })).not.toBeInTheDocument()
})
it.each([
  ['/preview/home?airport=2#top', '/?airport=2#top'],
  ['/home', '/'], ['/preview', '/'],
  ['/preview/arrivals?airport=2', '/arrivals?airport=2'],
  ['/preview/departures', '/departures'],
  ['/preview/management/airports', '/management/airports'],
  ['/preview/about', '/about'], ['/preview/documentation', '/documentation'],
])('redirects the old %s link to %s', async (from, to) => {
  open(from)
  expect(await screen.findByLabelText('Current route')).toHaveTextContent(to)
})
it('keeps management protected on canonical routes', () => {
  open('/management/flights')
  expect(screen.getByRole('heading', { name: 'Administrator sign in' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Add flight', exact: true })).not.toBeInTheDocument()
})
