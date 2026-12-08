import { useEffect, useState } from 'react'
import FlightList from './FlightList'

export default function FlightBoard({ direction, loadAirports, loadFlights, initialAirportId = '', networkLabel = 'YYZ / DXB / FRA' }) {
  const [state, setState] = useState({ status: 'loading', airports: [] })
  const [selectedId, setSelectedId] = useState(initialAirportId)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    loadAirports(controller.signal).then((airports) => {
      if (!controller.signal.aborted) setState({ status: 'ready', airports })
    }).catch(() => {
      if (!controller.signal.aborted) setState({ status: 'error', airports: [] })
    })
    return () => controller.abort()
  }, [loadAirports, attempt])

  const airport = state.airports.find((item) => String(item.id) === selectedId) ?? state.airports[0]
  const title = direction === 'arrivals' ? 'Arrivals' : 'Departures'

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">FLIGHT INFORMATION</p><h1>{title}</h1>
          <p>Select an airport to plan your next step.</p></div>
        <span className="network-label">{networkLabel}</span>
      </div>
      <section className="panel" aria-label="Airport connection">
        {state.status === 'loading' && <p role="status">Loading airports…</p>}
        {state.status === 'error' && <div><p role="alert">Unable to load airports. Check the connection and try again.</p>
          <button onClick={() => {
            setState({ status: 'loading', airports: [] })
            setAttempt((value) => value + 1)
          }}>Try again</button></div>}
        {state.status === 'ready' && !airport && <p>No airports available.</p>}
        {state.status === 'ready' && airport && <div className="airport-picker">
          <label htmlFor="airport">Airport</label>
          <select id="airport" value={String(airport.id)} onChange={(event) => setSelectedId(event.target.value)}>
            {state.airports.map((item) => <option key={item.id} value={String(item.id)}>{item.iataCode} — {item.name}</option>)}
          </select>
        </div>}
      </section>
      {airport && <FlightList airport={airport} direction={direction} loadFlights={loadFlights} />}
    </>
  )
}

