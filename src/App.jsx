import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { listAirports } from './lib/api'

function FlightBoard({ direction, loadAirports }) {
  const [state, setState] = useState({ status: 'loading', airports: [] })
  const [selectedId, setSelectedId] = useState('')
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
        <span className="network-label">YYZ / DXB / FRA</span>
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
            {state.airports.map((item) => <option key={item.id} value={String(item.id)}>{item.code} — {item.name}</option>)}
          </select>
        </div>}
      </section>
      {airport && <section className="panel flight-panel" aria-live="polite">
        <div className="panel-heading"><h2>{airport.code} · {title}</h2><span>{airport.name}</span></div>
        <div className="empty-state"><span aria-hidden="true">↗</span>
          <h3>Flight information is not connected yet.</h3>
          <p>Airport information is available. Flight updates will appear here when the service is connected.</p>
        </div>
      </section>}
    </>
  )
}

function Administration() {
  const entities = [
    ['Airports', 'Airport codes, locations and time zones.'],
    ['Airlines', 'Airline names and identifying codes.'],
    ['Aircraft', 'Aircraft capacity and airline assignments.'],
    ['Gates', 'Gates and their airport assignments.'],
    ['Flights', 'Schedules, routes, gates and flight status.'],
  ]
  return <><div className="page-heading"><div><p className="eyebrow">OPERATIONS</p>
    <h1>Administration</h1><p>Management pages are being prepared for the five project entities.</p></div></div>
    <section className="admin-list" aria-label="Management scope">
      {entities.map(([name, description]) => <article className="panel admin-row" key={name}>
        <div><h2>{name}</h2><p>{description}</p></div><span className="badge">Planned</span>
      </article>)}
    </section></>
}

export default function App({ loadAirports = listAirports }) {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><div className="header-inner">
      <Link className="brand" to="/" aria-label="SkyLink home"><span className="brand-symbol" aria-hidden="true">↗</span>
        <span>SkyLink<small>AIRPORT & FLIGHT MANAGEMENT</small></span></Link>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Arrivals</NavLink><NavLink to="/departures">Departures</NavLink>
        <NavLink to="/admin">Administration</NavLink>
      </nav>
    </div></header>
    <main id="main" className="main-content">
      <Routes>
        <Route path="/" element={<FlightBoard direction="arrivals" loadAirports={loadAirports} />} />
        <Route path="/departures" element={<FlightBoard direction="departures" loadAirports={loadAirports} />} />
        <Route path="/admin" element={<Administration />} />
        <Route path="*" element={<section className="panel"><h1>Page not found</h1><Link to="/">Return to arrivals</Link></section>} />
      </Routes>
    </main>
    <footer className="site-footer">SkyLink · Semester 4 Final Sprint <span>Toronto · Dubai · Frankfurt</span></footer>
  </>
}
