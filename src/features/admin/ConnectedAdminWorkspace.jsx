import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { createAirportAdminApi } from '../../lib/airport-admin-api'
import { createAirlineAdminApi } from '../../lib/airline-admin-api'
import { createAircraftAdminApi } from '../../lib/aircraft-admin-api'
import { createGateAdminApi } from '../../lib/gate-admin-api'
import { createFlightAdminApi } from '../../lib/flight-admin-api'
import { FlightStatusBadge } from '../flights/FlightPresentation'
import { formatLocalFetchTime } from '../brand/live-feeds'
import './admin-design-preview.css'

const root = import.meta.env.VITE_ADMIN_API_BASE_URL || '/api'
const defaultLoaders = { airports: createAirportAdminApi(root).list, airlines: createAirlineAdminApi(root).list, aircraft: createAircraftAdminApi(root).list, gates: createGateAdminApi(root).list, flights: createFlightAdminApi(root).list }
const metrics = [['airports', 'Airport', 'Airports', '⌂'], ['airlines', 'Airline', 'Airlines', '◉'], ['aircraft', 'Aircraft', 'Aircraft', '✈'], ['gates', 'Gate', 'Gates', '▦'], ['flights', 'Flight', 'Flights', '↗']]

// Mounted only inside AdminAccess after authentication. These loaders are read-only;
// children retain the real authenticated CRUD adapters and existing session boundary.
export default function ConnectedAdminWorkspace({ children, basePath = '/preview/management', loaders = defaultLoaders }) {
  const { pathname } = useLocation()
  const resource = metrics.find(([key]) => pathname === `${basePath}/${key}`)?.[0]
  const overview = pathname === basePath || pathname === `${basePath}/`
  const [attempt, setAttempt] = useState(0)
  const [snapshot, setSnapshot] = useState({ requestKey: null, records: {}, failures: [], loadedAt: null })
  const requestKey = `${pathname}:${attempt}`
  const loading = snapshot.requestKey !== requestKey
  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    let disposed = false
    const keys = metrics.map(([key]) => key)
    Promise.allSettled(keys.map(key => loaders[key](controller.signal))).then(results => {
      if (disposed) return
      const records = Object.fromEntries(keys.map((key, index) => [key, results[index].status === 'fulfilled' && Array.isArray(results[index].value) ? results[index].value : null]))
      setSnapshot({ requestKey, records, failures: keys.filter(key => !records[key]), loadedAt: new Date().toISOString() })
    }).finally(() => clearTimeout(timeout))
    return () => { disposed = true; controller.abort(); clearTimeout(timeout) }
  }, [loaders, requestKey])
  return <section className="admin-design connected-admin" aria-label="Connected administration workspace">
    <div className="design-preview-banner"><div><strong>Connected administration</strong><p>Changes are saved to the configured API. Review records before saving or deleting.</p></div><span className="design-mode">Authenticated workspace</span></div>
    <div className="design-layout"><aside className="design-sidebar"><p className="design-sidebar-title">ADMINISTRATION</p><nav aria-label="Management navigation"><NavLink to={basePath} end><span aria-hidden="true">▦</span> Overview</NavLink>{metrics.map(([key, , label, icon]) => <NavLink to={`${basePath}/${key}`} key={key}><span aria-hidden="true">{icon}</span>{label}</NavLink>)}</nav><div className="design-sidebar-note"><strong>Airport operations</strong><p>Manage your network, fleet, gates and flight schedules.</p></div></aside>
      <div className="design-workspace"><div className="design-topbar"><div><p className="eyebrow">WORKSPACE / {resource ? resource.toUpperCase() : 'OVERVIEW'}</p>{overview && <h1>Administration dashboard</h1>}<p>One connected view of your airport network.</p></div></div>
        <div className="design-source-row"><div><strong>{loading ? 'Loading API snapshot…' : snapshot.failures.length ? 'Some source data is unavailable' : 'API snapshot loaded'}</strong>{snapshot.loadedAt && <small>Loaded {formatLocalFetchTime(snapshot.loadedAt)}</small>}<small>Counts are a snapshot. Refresh after saving or deleting records.</small></div><button className="secondary-button" disabled={loading} onClick={() => setAttempt(value => value + 1)}>Refresh dashboard</button></div>
        {snapshot.failures.length > 0 && <p className="design-warning" role="status">Unavailable: {snapshot.failures.join(', ')}. Refresh the dashboard to retry.</p>}
        <div className="design-metrics">{metrics.map(([key, singular, label, icon]) => <section className="design-metric" aria-label={`${singular} count`} key={key}><span className="design-metric-icon" aria-hidden="true">{icon}</span><div><p>{label}</p><strong>{loading || !snapshot.records[key] ? '—' : snapshot.records[key].length}</strong><small>{loading ? 'Loading' : snapshot.records[key] ? 'API snapshot records' : 'Unavailable'}</small></div></section>)}</div>
        {overview ? <div className="design-overview-grid"><section className="design-panel"><div className="design-panel-title"><h2>Airport directory</h2><Link to={`${basePath}/airports`}>Manage airports →</Link></div><div className="design-airport-directory">{snapshot.records.airports?.map(row => <Link to={`${basePath}/airports`} key={row.id}><span className="design-airport-code">{row.iataCode}</span><span><strong>{row.name}</strong><small>{row.city} · {row.country}</small></span><span aria-hidden="true">→</span></Link>)}{!snapshot.records.airports?.length && <p>{loading ? 'Loading airports…' : snapshot.records.airports ? 'No airports available.' : 'Airport records unavailable.'}</p>}</div></section>
          <section className="design-panel"><div className="design-panel-title"><h2>Flight records</h2><Link to={`${basePath}/flights`}>Manage flights →</Link></div>{snapshot.records.flights?.length ? <table className="admin-table design-flight-table"><caption className="visually-hidden">Flight records in API order</caption><thead><tr><th scope="col">Flight</th><th scope="col">Route</th><th scope="col">Status</th></tr></thead><tbody>{snapshot.records.flights.slice(0, 4).map(row => <tr key={row.id}><th scope="row" data-label="Flight">{row.flightNumber}</th><td data-label="Route">{row.originAirportCode} → {row.destinationAirportCode}</td><td data-label="Status"><FlightStatusBadge status={row.status} /></td></tr>)}</tbody></table> : <p>{loading ? 'Loading flights…' : snapshot.records.flights ? 'No flight records available.' : 'Flight records unavailable.'}</p>}<p className="design-panel-footnote">Project records in API order.</p></section></div> : <div className={`design-airports design-entity design-entity--${resource || 'unknown'}`}>{children}</div>}
      </div>
    </div>
  </section>
}
