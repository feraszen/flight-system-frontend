import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { listAirports, listFlights } from './lib/api'
import FlightList from './features/flights/FlightList'
import AdminPreview from './features/admin/AdminPreview'
import AirportManagement from './features/admin/AirportManagement'
import AirlineManagement from './features/admin/AirlineManagement'
import AircraftManagement from './features/admin/AircraftManagement'
import GateManagement from './features/admin/GateManagement'
import FlightManagement from './features/admin/FlightManagement'
import AdminAccess from './features/admin/AdminAccess'

function FlightBoard({ direction, loadAirports, loadFlights }) {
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
            {state.airports.map((item) => <option key={item.id} value={String(item.id)}>{item.iataCode} — {item.name}</option>)}
          </select>
        </div>}
      </section>
      {airport && <FlightList airport={airport} direction={direction} loadFlights={loadFlights} />}
    </>
  )
}

export default function App({ loadAirports = listAirports, loadFlights = listFlights }) {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><div className="header-inner">
      <Link className="brand" to="/" aria-label="SkyLink home"><span className="brand-symbol" aria-hidden="true">↗</span>
        <span>SkyLink<small>AIRPORT & FLIGHT MANAGEMENT</small></span></Link>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Arrivals</NavLink><NavLink to="/departures">Departures</NavLink>
        <NavLink to="/management/airports">Administration</NavLink>
      </nav>
    </div></header>
    <main id="main" className="main-content">
      <Routes>
        <Route path="/" element={<FlightBoard direction="arrivals" loadAirports={loadAirports} loadFlights={loadFlights} />} />
        <Route path="/departures" element={<FlightBoard direction="departures" loadAirports={loadAirports} loadFlights={loadFlights} />} />
        <Route path="/admin/*" element={<AdminPreview />} />
        <Route path="/management" element={<AdminAccess />}>
          <Route path="airports" element={<AirportManagement />} />
          <Route path="airlines" element={<AirlineManagement />} />
          <Route path="aircraft" element={<AircraftManagement />} />
          <Route path="gates" element={<GateManagement />} />
          <Route path="flights" element={<FlightManagement />} />
        </Route>
        <Route path="*" element={<section className="panel"><h1>Page not found</h1><Link to="/">Return to arrivals</Link></section>} />
      </Routes>
    </main>
    <footer className="site-footer">SkyLink · Semester 4 Final Sprint <span>Toronto · Dubai · Frankfurt</span></footer>
  </>
}
