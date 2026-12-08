import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import App from '../../App'

const setup = path => render(<MemoryRouter initialEntries={[path]}><App loadAirports={vi.fn().mockResolvedValue([])} loadFlights={vi.fn().mockResolvedValue([])} loadWeather={vi.fn().mockResolvedValue(['YYZ · test forecast'])} /></MemoryRouter>)
it('offers a separate home preview with attributed forecasts and labelled project flights', async () => {
  setup('/preview/home')
  expect(screen.getByRole('heading', { name: /Your airport network/ })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Open-Meteo/ })).toBeInTheDocument()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Pause flight updates' }))
  expect(screen.getByRole('button', { name: 'Resume flight updates' })).toHaveAttribute('aria-pressed', 'true')
})
it('shows founder/contact details and non-navigating demo social controls', async () => {
  setup('/preview/about')
  expect(screen.getByRole('heading', { name: 'Feras Zen' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Darrell Declaro' })).toBeInTheDocument()
  expect(screen.getByText('info@skylink.com')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Instagram — demo only' }))
  expect(screen.getByRole('status')).toHaveTextContent('demonstration only')
  expect(screen.getByRole('link', { name: /Explore global air traffic/ })).toHaveAttribute('rel', 'noopener noreferrer')
})
it('identifies the academic project, keeps illustrative contacts as text and links the actual website', () => {
  setup('/about')
  expect(screen.getByText(/Semester 4 Final Sprint/)).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Academic demonstration only' })).toBeInTheDocument()
  expect(screen.getByText(/not configured as contact channels/)).toBeInTheDocument()
  for (const detail of ['info@skylink.com', 'skylink.ca', '+1 (709) 999-9999']) {
    expect(screen.getByText(detail).closest('a')).toBeNull()
  }
  expect(screen.getByRole('link', { name: 'Visit project website' })).toHaveAttribute('href', 'https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/')
})
it('keeps the Home navigation link in the header without a duplicate subpage button', () => {
  setup('/preview/about')
  expect(screen.getByRole('link', { name: 'Home', exact: true })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: '← Home' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Return Home' })).not.toBeInTheDocument()
})
it('removes the redundant UTC TIME label from the flight information heading', () => {
  setup('/preview/departures')
  expect(screen.getByRole('heading', { name: 'Departures', exact: true })).toBeInTheDocument()
  expect(screen.queryByText('UTC TIME', { exact: true })).not.toBeInTheDocument()
})
it('serves the approved Home at the root', async () => {
  setup('/')
  expect(await screen.findByText('No airports available.')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: /Your airport network/ })).toBeInTheDocument()
})
