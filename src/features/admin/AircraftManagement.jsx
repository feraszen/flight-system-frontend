import { useEffect, useRef, useState } from 'react'
import { aircraftFields, createAircraftAdminApi } from '../../lib/aircraft-admin-api'
import { createAirlineAdminApi } from '../../lib/airline-admin-api'
import { AirlineIdentity } from '../flights/FlightPresentation'
import './admin.css'

const labels = { registrationNumber: 'Registration number', manufacturer: 'Manufacturer', model: 'Model', capacity: 'Passenger capacity', airlineId: 'Airline' }
const configuredApi = import.meta.env.VITE_ADMIN_API_BASE_URL ? createAircraftAdminApi(import.meta.env.VITE_ADMIN_API_BASE_URL) : null
const configuredAirlineApi = import.meta.env.VITE_ADMIN_API_BASE_URL ? createAirlineAdminApi(import.meta.env.VITE_ADMIN_API_BASE_URL) : null
const blank = () => Object.fromEntries(aircraftFields.map(key => [key, '']))

function AircraftEditor({ record, airlines, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => record ? Object.fromEntries(aircraftFields.map(key => [key, String(record[key])])) : blank())
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const first = useRef(null)
  const form = useRef(null)
  useEffect(() => { first.current?.focus() }, [])
  async function submit(event) {
    event.preventDefault()
    if (lock.current) return
    const values = Object.fromEntries(aircraftFields.map(key => [key, draft[key].trim()]))
    values.registrationNumber = values.registrationNumber.toUpperCase()
    const invalid = Object.fromEntries(aircraftFields.filter(key => !values[key]).map(key => [key, `${labels[key]} is required.`]))
    values.capacity = Number(values.capacity)
    values.airlineId = Number(values.airlineId)
    if (!Number.isInteger(values.capacity) || values.capacity <= 0) invalid.capacity = 'Capacity must be a positive whole number.'
    if (!airlines.some(row => row.id === values.airlineId)) invalid.airlineId = 'Choose an available airline.'
    setErrors(invalid); setMessage('')
    if (Object.keys(invalid).length) { form.current.elements.namedItem(Object.keys(invalid)[0])?.focus(); return }
    lock.current = true; setBusy(true)
    try { await onSave(values, record?.id) } catch (error) {
      setMessage(`${error.message}. Your draft has been kept.`)
      setErrors(error.errors || {})
      form.current?.elements.namedItem(Object.keys(error.errors || {})[0])?.focus()
    } finally { lock.current = false; setBusy(false) }
  }
  return <form ref={form} className="panel admin-form" noValidate onSubmit={submit}>
    <h2>{record ? 'Edit aircraft' : 'Add aircraft'}</h2>
    {message && <p role="alert" className="form-alert">{message}</p>}
    <fieldset disabled={busy} style={{ border: 0, padding: 0, minWidth: 0 }}><legend className="visually-hidden">Aircraft details</legend>
      <div className="admin-form-grid">{aircraftFields.map((key, index) => <div className="admin-field" key={key}>
        <label htmlFor={`aircraft-${key}`}>{labels[key]}</label>
        {key === 'airlineId' ? <select id={`aircraft-${key}`} name={key} required value={draft[key]} onChange={event => setDraft(previous => ({ ...previous, [key]: event.target.value }))} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `aircraft-${key}-error` : undefined}><option value="">Choose an airline…</option>{airlines.map(airline => <option key={airline.id} value={String(airline.id)}>{airline.iataCode} — {airline.name}</option>)}</select> : <input ref={index === 0 ? first : undefined} id={`aircraft-${key}`} name={key} type={key === 'capacity' ? 'number' : 'text'} min={key === 'capacity' ? 1 : undefined} step={key === 'capacity' ? 1 : undefined} required value={draft[key]} onChange={event => setDraft(previous => ({ ...previous, [key]: event.target.value }))} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `aircraft-${key}-error` : undefined} />}
        {errors[key] && <span id={`aircraft-${key}-error`} className="field-error">{errors[key]}</span>}
      </div>)}</div>
      <div className="admin-actions"><button type="submit">{busy ? 'Saving…' : 'Save aircraft'}</button><button type="button" className="secondary-button" onClick={onCancel}>Cancel changes</button></div>
    </fieldset>
  </form>
}

export default function AircraftManagement({ api = configuredApi, airlineApi = configuredAirlineApi, prerequisiteHref = '/management/airlines', preview = false, branded = false }) {
  const [rows, setRows] = useState([])
  const [airlines, setAirlines] = useState([])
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
    if (!api || !airlineApi) return
    const controller = new AbortController()
    Promise.all([api.list(controller.signal), airlineApi.list(controller.signal)]).then(([records, companies]) => { if (!controller.signal.aborted) { setRows(records); setAirlines(companies); setStatus('ready') } }).catch(reason => { if (!controller.signal.aborted) { setError(reason.message); setStatus('error') } })
    return () => controller.abort()
  }, [api, airlineApi, attempt])
  if (!api || !airlineApi) return <section className="panel"><h1>Connected aircraft management</h1><p>Set VITE_ADMIN_API_BASE_URL to Darrell’s final API base URL including /api, then restart Vite. The sample administration remains available separately.</p></section>
  function closeForm() { setEditing(null); add.current?.focus() }
  async function save(values, id) {
    const saved = id ? await api.update(id, values) : await api.create(values)
    setRows(previous => id ? previous.map(row => row.id === id ? saved : row) : [...previous, saved])
    setNotice(preview ? 'Aircraft saved in this preview. No cloud data changed.' : 'Aircraft saved by the API. Refresh the list to verify persisted data.'); closeForm()
  }
  async function remove() {
    if (deleteLock.current) return
    deleteLock.current = true; setBusy(true); setError('')
    try {
      await api.remove(deleting.id)
      setRows(previous => previous.filter(row => row.id !== deleting.id)); setDeleting(null)
      setNotice(preview ? 'Aircraft removed from this preview. No cloud data changed.' : 'Aircraft deleted by the API.'); add.current?.focus()
    } catch (reason) { setError(reason.message) } finally { deleteLock.current = false; setBusy(false) }
  }
  const visible = rows.filter(row => [...aircraftFields, 'airlineName'].some(key => String(row[key]).toLowerCase().includes(query.trim().toLowerCase())))
  return <>
    <div className="page-heading"><div><p className="eyebrow">{preview ? 'ADMINISTRATION / DESIGN PREVIEW' : 'CONNECTED ADMINISTRATION'}</p><h1>Manage aircraft</h1><p>{preview ? "Changes stay in this preview only." : "Changes are saved to the configured API."}</p></div><button ref={add} disabled={status !== 'ready' || busy || !!editing || !airlines.length} onClick={() => { setEditing({}); setDeleting(null); setNotice(''); setError('') }}>Add aircraft</button></div>
    {status === 'ready' && !airlines.length && <p role="status">Create an airline before adding aircraft. <a href={prerequisiteHref}>Manage airlines</a></p>}
    {notice && <p role="status" className="preview-notice">{notice}</p>}
    {error && <p role="alert" className="form-alert">{error}</p>}
    {status === 'loading' && <p role="status">Loading aircraft…</p>}
    {status === 'error' && <button onClick={() => { setStatus('loading'); setError(''); setAttempt(value => value + 1) }}>Retry</button>}
    {editing && <AircraftEditor key={editing.id ?? 'new'} record={editing.id ? editing : null} airlines={airlines} onSave={save} onCancel={closeForm} />}
    {deleting && <section className="panel delete-confirmation" role="group" aria-label="Delete aircraft"><h2>Delete {deleting.registrationNumber}?</h2><p>{preview ? "This removes the record from this preview only. Referenced records may be rejected." : 'This removes the aircraft from the API. Referenced aircraft may be rejected.'}</p><div className="admin-actions"><button ref={cancelDelete} disabled={busy} className="secondary-button" onClick={() => { setDeleting(null); setError(''); deleteTrigger.current?.focus() }}>Cancel deletion</button><button disabled={busy} className="danger-button" onClick={remove}>{busy ? 'Deleting…' : 'Confirm delete'}</button></div></section>}
    {status === 'ready' && <section className="panel"><div className="admin-list-toolbar"><label htmlFor="aircraft-search">Search aircraft</label><input id="aircraft-search" type="search" value={query} onChange={event => setQuery(event.target.value)} /><button className="secondary-button" disabled={!!editing || !!deleting || busy} onClick={() => { setStatus('loading'); setError(''); setNotice(''); setAttempt(value => value + 1) }}>Refresh list</button></div>
      {!visible.length ? <p>{query ? 'No matching aircraft.' : 'No aircraft yet. Add an aircraft to begin.'}</p> : <table className="admin-table"><caption className="visually-hidden">{preview ? "Aircraft design preview records" : "Aircrafts from the API"}</caption><thead><tr><th scope="col">Registration</th><th scope="col">Manufacturer / model</th><th scope="col">Capacity</th><th scope="col">Airline</th><th scope="col">Actions</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}><th scope="row" data-label="Registration">{row.registrationNumber}</th><td data-label="Manufacturer / model">{row.manufacturer} / {row.model}</td><td data-label="Capacity">{row.capacity}</td><td data-label="Airline">{preview || branded ? <AirlineIdentity name={row.airlineName} /> : row.airlineName}</td><td data-label="Actions"><div className="admin-actions"><button disabled={!!editing || busy} className="secondary-button" aria-label={`Edit ${row.registrationNumber}`} onClick={() => { setEditing(row); setDeleting(null); setError(''); setNotice('') }}>Edit</button><button disabled={!!editing || busy} className="text-danger" aria-label={`Delete ${row.registrationNumber}`} onClick={event => { deleteTrigger.current = event.currentTarget; setDeleting(row); setError(''); setNotice('') }}>Delete</button></div></td></tr>)}</tbody></table>}
    </section>}
  </>
}
