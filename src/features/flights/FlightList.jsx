import { useEffect, useState } from 'react'
import { AirlineIdentity, FlightStatusBadge } from './FlightPresentation'

export default function FlightList({ airport, direction, loadFlights }) {
  const [state, setState] = useState({ status: 'loading', flights: [] })
  const [attempt, setAttempt] = useState(0)
  const isArrival = direction === 'arrivals'
  const title = isArrival ? 'Arrivals' : 'Departures'

  useEffect(() => {
    const controller = new AbortController()
    loadFlights(controller.signal).then((flights) => {
      if (!controller.signal.aborted) setState({ status: 'ready', flights })
    }).catch(() => {
      if (!controller.signal.aborted) setState({ status: 'error', flights: [] })
    })
    return () => controller.abort()
  }, [loadFlights, attempt])

  function refresh() {
    setState({ status: 'loading', flights: [] })
    setAttempt((value) => value + 1)
  }

  const timeKey = isArrival ? 'scheduledArrival' : 'scheduledDeparture'
  const flights = state.flights.filter((flight) =>
    (isArrival ? flight.destinationAirportId : flight.originAirportId) === airport.id)
    .sort((a, b) => Date.parse(a[timeKey]) - Date.parse(b[timeKey]))

  return <section className="panel flight-panel" aria-label={`${title} at ${airport.iataCode}`}>
    <div className="panel-heading">
      <div><h2>{airport.iataCode} · {title}</h2><span>{airport.name} · All scheduled times UTC</span></div>
      <button className="secondary-button" disabled={state.status === 'loading'} onClick={refresh}>Refresh flights</button>
    </div>
    <div aria-live="polite">
      {state.status === 'loading' && <p className="flight-message" role="status">Loading flights…</p>}
      {state.status === 'error' && <div className="flight-message">
        <p role="alert">Unable to load flights. Check the connection and try again.</p>
        <button onClick={refresh}>Retry flights</button>
      </div>}
      {state.status === 'ready' && flights.length === 0 && <div className="empty-state">
        <span aria-hidden="true">↗</span><h3>No {direction} for this airport.</h3>
        <p>Select another airport or refresh flight information.</p>
      </div>}
      {state.status === 'ready' && flights.length > 0 && <table className="flight-table">
        <caption className="visually-hidden">{title} at {airport.iataCode}</caption>
        <thead><tr><th scope="col">Flight</th><th scope="col">{isArrival ? 'From' : 'To'}</th>
          <th scope="col">Airline</th><th scope="col">Aircraft</th><th scope="col">Scheduled (UTC)</th><th scope="col">Gate</th><th scope="col">Status</th></tr></thead>
        <tbody>{flights.map((flight) => {
          const otherCode = isArrival ? flight.originAirportCode : flight.destinationAirportCode
          const gate = isArrival ? flight.arrivalGateNumber : flight.departureGateNumber
          const scheduled = flight[timeKey]
          return <tr key={flight.id}>
            <th scope="row" data-label="Flight">{flight.flightNumber}</th>
            <td data-label={isArrival ? 'From' : 'To'}><strong>{otherCode}</strong></td>
            <td data-label="Airline"><AirlineIdentity name={flight.airlineName} /></td>
            <td data-label="Aircraft">{flight.aircraftModel}</td>
            <td data-label="Scheduled (UTC)"><time dateTime={scheduled}>{new Date(scheduled).toISOString().slice(0, 16).replace('T', ' ')} UTC</time></td>
            <td data-label="Gate">{gate || 'Unassigned'}</td>
            <td data-label="Status"><FlightStatusBadge status={flight.status} /></td>
          </tr>
        })}</tbody>
      </table>}
    </div>
  </section>
}
