import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AirlineIdentity, FlightStatusBadge } from './FlightPresentation'

it('gives each status its named badge while retaining readable text', () => {
  const statuses = ['SCHEDULED', 'ARRIVED', 'BOARDING', 'DELAYED', 'CANCELLED', 'DEPARTED']
  render(<>{statuses.map(status => <FlightStatusBadge key={status} status={status} />)}</>)
  for (const status of statuses) expect(screen.getByText(status)).toHaveAttribute('data-flight-status', status)
  expect(screen.getByText('DELAYED')).toHaveClass('flight-status--delayed')
  expect(screen.getByText('CANCELLED')).toHaveClass('flight-status--cancelled')
})
it('shows the matched airline logo next to its name and keeps the name on image failure', () => {
  const view = render(<AirlineIdentity name="Air Canada" />)
  expect(screen.getByText('Air Canada')).toBeInTheDocument()
  const image = view.container.querySelector('img')
  expect(image).toHaveAttribute('src', '/airlines/AC.png')
  expect(image).toHaveAttribute('alt', '')
  fireEvent.error(image)
  expect(view.container.querySelector('img')).toBeNull()
  expect(screen.getByText('Air Canada')).toBeInTheDocument()
})
it('does not guess logos from flight numbers or numeric IDs for an unknown airline', () => {
  const view = render(<AirlineIdentity name="New Academic Airline" />)
  expect(view.container.querySelector('img')).toBeNull()
  expect(screen.getByText('New Academic Airline')).toBeInTheDocument()
})
