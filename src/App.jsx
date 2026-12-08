import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { listAirports, listFlights } from './lib/api'
import FlightBoard from './features/flights/FlightBoard'
import AdminPreview from './features/admin/AdminPreview'
import AirportManagement from './features/admin/AirportManagement'
import AirlineManagement from './features/admin/AirlineManagement'
import AircraftManagement from './features/admin/AircraftManagement'
import GateManagement from './features/admin/GateManagement'
import FlightManagement from './features/admin/FlightManagement'
import AdminAccess from './features/admin/AdminAccess'
import BrandPreview from './features/brand/BrandPreview'

export default function App({ loadAirports = listAirports, loadFlights = listFlights, loadWeather }) {
  const location = useLocation()
  if (location.pathname === '/preview' || location.pathname.startsWith('/preview/')) return <BrandPreview loadAirports={loadAirports} loadFlights={loadFlights} loadWeather={loadWeather} />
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
