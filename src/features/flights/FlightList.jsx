import { useEffect, useState } from 'react'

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

  const flights = state.flights.filter((flight) =>
    (isArrival ? flight.arrivalAirport.id : flight.departureAirport.id) === airport.id)

  return <section className="panel flight-panel" aria-label={`${title} at ${airport.code}`}>
    <div className="panel-heading">
      <div><h2>{airport.code} · {title}</h2><span>{airport.name}</span></div>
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
        <caption className="visually-hidden">{title} at {airport.code}</caption>
        <thead><tr><th scope="col">Record</th><th scope="col">{isArrival ? 'From' : 'To'}</th>
          <th scope="col">Airline</th><th scope="col">Aircraft</th></tr></thead>
        <tbody>{flights.map((flight) => {
          const otherAirport = isArrival ? flight.departureAirport : flight.arrivalAirport
          return <tr key={flight.id}>
            <th scope="row" data-label="Record">Record #{flight.id}</th>
            <td data-label={isArrival ? 'From' : 'To'}><strong>{otherAirport.code}</strong><span>{otherAirport.name}</span></td>
            <td data-label="Airline">{flight.aircraft.airlineName}</td>
            <td data-label="Aircraft">{flight.aircraft.type}</td>
          </tr>
        })}</tbody>
      </table>}
    </div>
  </section>
}
