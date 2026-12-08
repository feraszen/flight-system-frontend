import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import AirportManagement from './AirportManagement'
import { createAirportAdminApi } from '../../lib/airport-admin-api'
import { createAirlineAdminApi } from '../../lib/airline-admin-api'
import { createAircraftAdminApi } from '../../lib/aircraft-admin-api'
import { createGateAdminApi } from '../../lib/gate-admin-api'
import { createFlightAdminApi } from '../../lib/flight-admin-api'
import { FlightStatusBadge } from '../flights/FlightPresentation'
import { formatLocalFetchTime } from '../brand/live-feeds'
import { createAirportPreviewStore } from './design-preview-model'
import './admin-design-preview.css'

const base = '/preview/admin-design'
const root = import.meta.env.VITE_API_BASE_URL || '/api'
const defaultLoaders = {
  airports: createAirportAdminApi(root).list, airlines: createAirlineAdminApi(root).list,
  aircraft: createAircraftAdminApi(root).list, gates: createGateAdminApi(root).list, flights: createFlightAdminApi(root).list,
}
const metrics = [['airports', 'Airport', 'Airports', '⌂'], ['airlines', 'Airline', 'Airlines', '◉'], ['aircraft', 'Aircraft', 'Aircraft', '✈'], ['gates', 'Gate', 'Gates', '▦'], ['flights', 'Flight', 'Flights', '↗']]
function previewStore(source, onChange) {
  if (!source.airports) return null
  const protectedIds = source.gates && source.flights
    ? [...source.gates.map(row => row.airportId), ...source.flights.flatMap(row => [row.originAirportId, row.destinationAirportId])]
    : source.airports.map(row => row.id)
  return createAirportPreviewStore(source.airports, protectedIds, onChange)
}

export default function AdminDesignPreview({ loaders = defaultLoaders }) {
  const { pathname } = useLocation()
  const airportsPage = pathname === `${base}/airports`
  const [attempt, setAttempt] = useState(0)
  const [workspace, setWorkspace] = useState({ status: 'loading', source: {}, airports: [], api: null, failures: [], dirty: false, revision: 0, loadedAt: null })
  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    let disposed = false
    const keys = metrics.map(([key]) => key)
    Promise.allSettled(keys.map(key => loaders[key](controller.signal))).then(results => {
      if (disposed) return
      const source = Object.fromEntries(keys.map((key, index) => [key, results[index].status === 'fulfilled' && Array.isArray(results[index].value) ? results[index].value : null]))
      const api = previewStore(source, rows => setWorkspace(previous => ({ ...previous, airports: rows, dirty: true })))
      setWorkspace(previous => ({ status: 'ready', source, airports: source.airports || [], api, failures: keys.filter(key => !source[key]), dirty: false, revision: previous.revision + 1, loadedAt: new Date().toISOString() }))
    }).finally(() => clearTimeout(timeout))
    return () => { disposed = true; clearTimeout(timeout); controller.abort() }
  }, [loaders, attempt])
  function reset() {
    const api = previewStore(workspace.source, rows => setWorkspace(previous => ({ ...previous, airports: rows, dirty: true })))
    setWorkspace(previous => ({ ...previous, api, airports: previous.source.airports || [], dirty: false, revision: previous.revision + 1 }))
  }
  return <section className="admin-design" aria-label="Administration design workspace">
    <div className="design-preview-banner"><div><strong>Interactive design preview</strong><p>Edits stay in this preview. No changes are published to the cloud.</p></div><span className="design-mode">{workspace.dirty ? 'Local changes' : 'API snapshot'}</span></div>
    <div className="design-layout">
      <aside className="design-sidebar"><p className="design-sidebar-title">ADMINISTRATION</p><nav aria-label="Design workspace navigation">
        <NavLink to={base} end><span aria-hidden="true">▦</span> Overview</NavLink><NavLink to={`${base}/airports`}><span aria-hidden="true">⌂</span> Airports</NavLink>
        <span className="design-nav-caption">EXISTING MANAGEMENT</span>
        {['airlines', 'aircraft', 'gates', 'flights'].map((name, index) => <Link to={`/preview/management/${name}`} key={name}><span aria-hidden="true">{['◉', '✈', '▥', '↗'][index]}</span>{name[0].toUpperCase() + name.slice(1)}<small>↗</small></Link>)}
      </nav><div className="design-sidebar-note"><strong>Preview workspace</strong><p>Try the overview and airport forms. Other sections open the existing sign-in protected administration.</p></div></aside>
      <div className="design-workspace">
        <div className="design-topbar"><div><p className="eyebrow">WORKSPACE / {airportsPage ? 'AIRPORTS' : 'OVERVIEW'}</p>{!airportsPage && <h1>Administration dashboard</h1>}<p>One connected view of your airport network.</p></div><Link className="secondary-button design-connected-link" to="/preview/management/airports">Open connected administration ↗</Link></div>
        <div className="design-source-row"><div><strong>{workspace.status === 'loading' ? 'Loading API snapshot…' : workspace.failures.length ? 'Some source data is unavailable' : 'API snapshot loaded'}</strong>{workspace.loadedAt && <small>Loaded {formatLocalFetchTime(workspace.loadedAt)}</small>}</div><div className="admin-actions"><button className="secondary-button" disabled={workspace.status === 'loading'} onClick={() => { setWorkspace(previous => ({ ...previous, status: 'loading' })); setAttempt(value => value + 1) }}>Reload snapshot</button><button className="secondary-button" disabled={!workspace.dirty || workspace.status === 'loading'} onClick={reset}>Reset local changes</button></div></div>
        {workspace.failures.length > 0 && <p className="design-warning" role="alert">Unavailable: {workspace.failures.join(', ')}. Counts are not estimated. Reload the snapshot to retry.</p>}
        <div className="design-metrics">{metrics.map(([key, singular, label, icon]) => {
          const records = key === 'airports' && workspace.source.airports ? workspace.airports : workspace.source[key]
          return <section className="design-metric" aria-label={`${singular} count`} key={key}><span className="design-metric-icon" aria-hidden="true">{icon}</span><div><p>{label}</p><strong>{workspace.status === 'loading' ? '—' : records ? records.length : '—'}</strong><small>{workspace.status === 'loading' ? 'Loading' : records ? workspace.dirty && key === 'airports' ? 'Local preview records' : 'Snapshot records' : 'Unavailable'}</small></div></section>
        })}</div>
        {airportsPage ? <div className="design-airports">{workspace.api ? <AirportManagement key={workspace.revision} api={workspace.api} preview /> : <section className="panel"><h1>Airport preview</h1><p>{workspace.status === 'loading' ? 'Loading airport records…' : 'Airport source unavailable. Reload the snapshot to try again.'}</p></section>}</div> : <div className="design-overview-grid">
          <section className="design-panel"><div className="design-panel-title"><div><p className="eyebrow">YOUR NETWORK</p><h2>Airport directory</h2></div><Link to={`${base}/airports`}>Manage airports →</Link></div><div className="design-airport-directory">{workspace.airports.map(row => <Link to={`${base}/airports`} key={row.id}><span className="design-airport-code">{row.iataCode}</span><span><strong>{row.name}</strong><small>{row.city} · {row.country}</small></span><span aria-hidden="true">→</span></Link>)}{!workspace.airports.length && <p>{workspace.status === 'loading' ? 'Loading airports…' : workspace.source.airports ? 'No airports in this snapshot.' : 'Airport records unavailable.'}</p>}</div></section>
          <section className="design-panel"><div className="design-panel-title"><div><p className="eyebrow">OPERATIONS SNAPSHOT</p><h2>Flight records</h2></div></div>{workspace.source.flights?.length ? <table className="admin-table design-flight-table"><caption className="visually-hidden">Flight records in API order</caption><thead><tr><th scope="col">Flight</th><th scope="col">Route</th><th scope="col">Status</th></tr></thead><tbody>{workspace.source.flights.slice(0, 4).map(row => <tr key={row.id}><th scope="row" data-label="Flight">{row.flightNumber}</th><td data-label="Route">{row.originAirportCode} → {row.destinationAirportCode}</td><td data-label="Status"><FlightStatusBadge status={row.status} /></td></tr>)}</tbody></table> : <p>{workspace.status === 'loading' ? 'Loading flights…' : workspace.source.flights ? 'No flight records in this snapshot.' : 'Flight records unavailable.'}</p>}<p className="design-panel-footnote">Project records in API order. This is not a live worldwide flight feed.</p></section>
        </div>}
      </div>
    </div>
  </section>
}
