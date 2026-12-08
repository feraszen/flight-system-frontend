import { useEffect, useRef, useState } from 'react'
import { createFlightAdminApi } from '../../lib/flight-admin-api'
import { createAirportAdminApi } from '../../lib/airport-admin-api'
import { createAirlineAdminApi } from '../../lib/airline-admin-api'
import { createAircraftAdminApi } from '../../lib/aircraft-admin-api'
import { createGateAdminApi } from '../../lib/gate-admin-api'
import FlightEditor from './FlightEditor'
import { AirlineIdentity, FlightStatusBadge } from '../flights/FlightPresentation'
import './admin.css'

const root = import.meta.env.VITE_ADMIN_API_BASE_URL
const configuredApi = root ? createFlightAdminApi(root) : null
const configuredSources = root ? { airports: createAirportAdminApi(root), airlines: createAirlineAdminApi(root), aircraft: createAircraftAdminApi(root), gates: createGateAdminApi(root) } : null
const columns = [{ key: 'flightNumber', label: 'Flight number' }, { key: 'route', label: 'Route' }, { key: 'airlineName', label: 'Airline' }, { key: 'scheduledDeparture', label: 'Departure (UTC)' }, { key: 'scheduledArrival', label: 'Arrival (UTC)' }, { key: 'status', label: 'Status' }]

export default function FlightManagement({ api = configuredApi, sources = configuredSources, prerequisiteHref = '/admin', preview = false, branded = false }) {
  const [rows, setRows] = useState([])
  const [lookups, setLookups] = useState({ airports: [], airlines: [], aircraft: [], gates: [] })
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const add = useRef(null), cancelDelete = useRef(null), deleteTrigger = useRef(null), deleteLock = useRef(false)
  useEffect(() => { if (deleting) cancelDelete.current?.focus() }, [deleting])
  useEffect(() => {
    if (!api || !sources) return
    const controller = new AbortController()
    const entries = Object.entries(sources)
    Promise.all([api.list(controller.signal), ...entries.map(([, source]) => source.list(controller.signal))]).then(([records, ...lists]) => {
      if (!controller.signal.aborted) { setRows(records); setLookups(Object.fromEntries(entries.map(([key], index) => [key, lists[index]]))); setStatus('ready') }
    }).catch(reason => { if (!controller.signal.aborted) { setError(reason.message); setStatus('error') } })
    return () => controller.abort()
  }, [api, sources, attempt])
  if (!api || !sources) return <section className="panel"><h1>Connected flight management</h1><p>Set VITE_ADMIN_API_BASE_URL to the final API base URL including /api, then restart Vite.</p></section>
  const canCreate = lookups.airports.length >= 2 && lookups.aircraft.some(plane => lookups.airlines.some(airline => airline.id === plane.airlineId))
  function closeForm() { setEditing(null); add.current?.focus() }
  async function save(values, id) {
    const saved = id ? await api.update(id, values) : await api.create(values)
    setRows(previous => id ? previous.map(row => row.id === id ? saved : row) : [...previous, saved])
    setNotice(preview ? 'Flight saved in this preview. No cloud data changed.' : 'Flight saved by the API. Refresh the list to verify persisted data.'); closeForm()
  }
  async function remove() {
    if (deleteLock.current) return
    deleteLock.current = true; setBusy(true); setError('')
    try { await api.remove(deleting.id); setRows(previous => previous.filter(row => row.id !== deleting.id)); setDeleting(null); setNotice(preview ? 'Flight removed from this preview. No cloud data changed.' : 'Flight deleted by the API.'); add.current?.focus() }
    catch (reason) { setError(reason.message) } finally { deleteLock.current = false; setBusy(false) }
  }
  function display(row, key) {
    if (key === 'route') return `${row.originAirportCode} → ${row.destinationAirportCode}`
    if (key === 'scheduledDeparture' || key === 'scheduledArrival') return new Date(row[key]).toISOString().replace('T', ' ').replace('.000Z', 'Z')
    return row[key]
  }
  const visible = rows.filter(row => columns.some(column => String(display(row, column.key)).toLowerCase().includes(query.trim().toLowerCase())))
  return <>
    <div className="page-heading"><div><p className="eyebrow">{preview ? 'ADMINISTRATION / DESIGN PREVIEW' : 'CONNECTED ADMINISTRATION'}</p><h1>Manage flights</h1><p>{preview ? "Schedules are shown in UTC. Changes stay in this preview only." : "Schedules are shown in UTC. Changes are saved to the configured API."}</p></div><button ref={add} disabled={status !== 'ready' || busy || !!editing || !canCreate} onClick={() => { setEditing({}); setDeleting(null); setError(''); setNotice('') }}>Add flight</button></div>
    {status === 'ready' && !canCreate && <p role="status">Create at least two airports and an aircraft assigned to an airline before adding flights. <a href={prerequisiteHref}>Manage prerequisite records</a></p>}
    {notice && <p role="status" className="preview-notice">{notice}</p>}
    {error && <p role="alert" className="form-alert">{error}</p>}
    {status === 'loading' && <p role="status">Loading flights and related records…</p>}
    {status === 'error' && <button onClick={() => { setStatus('loading'); setError(''); setAttempt(value => value + 1) }}>Retry</button>}
    {editing && <FlightEditor key={editing.id ?? 'new'} record={editing.id ? editing : null} lookups={lookups} onSave={save} onCancel={closeForm} />}
    {deleting && <section className="panel delete-confirmation" role="group" aria-label="Delete flight"><h2>Delete {deleting.flightNumber}?</h2><p>{deleting.originAirportCode} → {deleting.destinationAirportCode} · {deleting.scheduledDeparture}</p><p>{preview ? "This removes the record from this preview only. Referenced records may be rejected." : 'This removes the flight from the API.'}</p><div className="admin-actions"><button ref={cancelDelete} disabled={busy} className="secondary-button" onClick={() => { setDeleting(null); setError(''); deleteTrigger.current?.focus() }}>Cancel deletion</button><button disabled={busy} className="danger-button" onClick={remove}>{busy ? 'Deleting…' : 'Confirm delete'}</button></div></section>}
    {status === 'ready' && <section className="panel"><div className="admin-list-toolbar"><label htmlFor="flight-search">Search flights</label><input id="flight-search" type="search" value={query} onChange={event => setQuery(event.target.value)} /><button className="secondary-button" disabled={!!editing || !!deleting || busy} onClick={() => { setStatus('loading'); setError(''); setNotice(''); setAttempt(value => value + 1) }}>Refresh list</button></div>
      {!visible.length ? <p>{query ? 'No matching flights.' : 'No flights yet. Add a flight to begin.'}</p> : <table className="admin-table"><caption className="visually-hidden">{preview ? "Flights design preview records" : "Flights from the API"}</caption><thead><tr>{columns.map(column => <th key={column.key} scope="col">{column.label}</th>)}<th scope="col">Actions</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}>{columns.map((column, index) => index === 0 ? <th scope="row" key={column.key} data-label={column.label}>{display(row, column.key)}</th> : <td key={column.key} data-label={column.label}>{(preview || branded) && column.key === 'status' ? <FlightStatusBadge status={row.status} /> : (preview || branded) && column.key === 'airlineName' ? <AirlineIdentity name={row.airlineName} /> : display(row, column.key)}</td>)}<td data-label="Actions"><div className="admin-actions"><button disabled={!!editing || busy} className="secondary-button" aria-label={`Edit ${row.flightNumber}`} onClick={() => { setEditing(row); setDeleting(null); setError(''); setNotice('') }}>Edit</button><button disabled={!!editing || busy} className="text-danger" aria-label={`Delete ${row.flightNumber}`} onClick={event => { deleteTrigger.current = event.currentTarget; setDeleting(row); setError(''); setNotice('') }}>Delete</button></div></td></tr>)}</tbody></table>}
    </section>}
  </>
}
