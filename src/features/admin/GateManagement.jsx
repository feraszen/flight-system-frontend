import { useEffect, useRef, useState } from 'react'
import { gateFields, createGateAdminApi } from '../../lib/gate-admin-api'
import { createAirportAdminApi } from '../../lib/airport-admin-api'
import './admin.css'

const labels = { gateNumber: 'Gate number', terminal: 'Terminal', airportId: 'Airport' }
const configuredApi = import.meta.env.VITE_ADMIN_API_BASE_URL ? createGateAdminApi(import.meta.env.VITE_ADMIN_API_BASE_URL) : null
const configuredAirportApi = import.meta.env.VITE_ADMIN_API_BASE_URL ? createAirportAdminApi(import.meta.env.VITE_ADMIN_API_BASE_URL) : null
const blank = () => Object.fromEntries(gateFields.map(key => [key, '']))

function GateEditor({ record, airports, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => record ? Object.fromEntries(gateFields.map(key => [key, String(record[key])])) : blank())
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
    const values = Object.fromEntries(gateFields.map(key => [key, draft[key].trim()]))
    values.gateNumber = values.gateNumber.toUpperCase()
    const invalid = Object.fromEntries(gateFields.filter(key => !values[key]).map(key => [key, `${labels[key]} is required.`]))
    values.airportId = Number(values.airportId)
    if (!airports.some(row => row.id === values.airportId)) invalid.airportId = 'Choose an available airport.'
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
    <h2>{record ? 'Edit gate' : 'Add gate'}</h2>
    {message && <p role="alert" className="form-alert">{message}</p>}
    <fieldset disabled={busy} style={{ border: 0, padding: 0, minWidth: 0 }}><legend className="visually-hidden">Gate details</legend>
      <div className="admin-form-grid">{gateFields.map((key, index) => <div className="admin-field" key={key}>
        <label htmlFor={`gate-${key}`}>{labels[key]}</label>
        {key === 'airportId' ? <select id={`gate-${key}`} name={key} required value={draft[key]} onChange={event => setDraft(previous => ({ ...previous, [key]: event.target.value }))} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `gate-${key}-error` : undefined}><option value="">Choose an airport…</option>{airports.map(airport => <option key={airport.id} value={String(airport.id)}>{airport.iataCode} — {airport.name}</option>)}</select> : <input ref={index === 0 ? first : undefined} id={`gate-${key}`} name={key} type='text' required value={draft[key]} onChange={event => setDraft(previous => ({ ...previous, [key]: event.target.value }))} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `gate-${key}-error` : undefined} />}
        {errors[key] && <span id={`gate-${key}-error`} className="field-error">{errors[key]}</span>}
      </div>)}</div>
      <div className="admin-actions"><button type="submit">{busy ? 'Saving…' : 'Save gate'}</button><button type="button" className="secondary-button" onClick={onCancel}>Cancel changes</button></div>
    </fieldset>
  </form>
}

export default function GateManagement({ api = configuredApi, airportApi = configuredAirportApi, prerequisiteHref = '/management/airports', preview = false }) {
  const [rows, setRows] = useState([])
  const [airports, setAirports] = useState([])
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
    if (!api || !airportApi) return
    const controller = new AbortController()
    Promise.all([api.list(controller.signal), airportApi.list(controller.signal)]).then(([records, companies]) => { if (!controller.signal.aborted) { setRows(records); setAirports(companies); setStatus('ready') } }).catch(reason => { if (!controller.signal.aborted) { setError(reason.message); setStatus('error') } })
    return () => controller.abort()
  }, [api, airportApi, attempt])
  if (!api || !airportApi) return <section className="panel"><h1>Connected gate management</h1><p>Set VITE_ADMIN_API_BASE_URL to Darrell’s final API base URL including /api, then restart Vite. The sample administration remains available separately.</p></section>
  function closeForm() { setEditing(null); add.current?.focus() }
  async function save(values, id) {
    const saved = id ? await api.update(id, values) : await api.create(values)
    setRows(previous => id ? previous.map(row => row.id === id ? saved : row) : [...previous, saved])
    setNotice(preview ? 'Gate saved in this preview. No cloud data changed.' : 'Gate saved by the API. Refresh the list to verify persisted data.'); closeForm()
  }
  async function remove() {
    if (deleteLock.current) return
    deleteLock.current = true; setBusy(true); setError('')
    try {
      await api.remove(deleting.id)
      setRows(previous => previous.filter(row => row.id !== deleting.id)); setDeleting(null)
      setNotice(preview ? 'Gate removed from this preview. No cloud data changed.' : 'Gate deleted by the API.'); add.current?.focus()
    } catch (reason) { setError(reason.message) } finally { deleteLock.current = false; setBusy(false) }
  }
  const visible = rows.filter(row => [...gateFields, 'airportCode'].some(key => String(row[key]).toLowerCase().includes(query.trim().toLowerCase())))
  return <>
    <div className="page-heading"><div><p className="eyebrow">{preview ? 'ADMINISTRATION / DESIGN PREVIEW' : 'CONNECTED ADMINISTRATION'}</p><h1>Manage gates</h1><p>{preview ? "Changes stay in this preview only." : "Changes are saved to the configured API."}</p></div><button ref={add} disabled={status !== 'ready' || busy || !!editing || !airports.length} onClick={() => { setEditing({}); setDeleting(null); setNotice(''); setError('') }}>Add gate</button></div>
    {status === 'ready' && !airports.length && <p role="status">Create an airport before adding gates. <a href={prerequisiteHref}>Manage airports</a></p>}
    {notice && <p role="status" className="preview-notice">{notice}</p>}
    {error && <p role="alert" className="form-alert">{error}</p>}
    {status === 'loading' && <p role="status">Loading gates…</p>}
    {status === 'error' && <button onClick={() => { setStatus('loading'); setError(''); setAttempt(value => value + 1) }}>Retry</button>}
    {editing && <GateEditor key={editing.id ?? 'new'} record={editing.id ? editing : null} airports={airports} onSave={save} onCancel={closeForm} />}
    {deleting && <section className="panel delete-confirmation" role="group" aria-label="Delete gate"><h2>Delete {deleting.airportCode} / {deleting.terminal} / {deleting.gateNumber}?</h2><p>{preview ? "This removes the record from this preview only. Referenced records may be rejected." : 'This removes the gate from the API. Referenced gate may be rejected.'}</p><div className="admin-actions"><button ref={cancelDelete} disabled={busy} className="secondary-button" onClick={() => { setDeleting(null); setError(''); deleteTrigger.current?.focus() }}>Cancel deletion</button><button disabled={busy} className="danger-button" onClick={remove}>{busy ? 'Deleting…' : 'Confirm delete'}</button></div></section>}
    {status === 'ready' && <section className="panel"><div className="admin-list-toolbar"><label htmlFor="gate-search">Search gates</label><input id="gate-search" type="search" value={query} onChange={event => setQuery(event.target.value)} /><button className="secondary-button" disabled={!!editing || !!deleting || busy} onClick={() => { setStatus('loading'); setError(''); setNotice(''); setAttempt(value => value + 1) }}>Refresh list</button></div>
      {!visible.length ? <p>{query ? 'No matching gate.' : 'No gates yet. Add a gate to begin.'}</p> : <table className="admin-table"><caption className="visually-hidden">{preview ? "Gates design preview records" : "Gates from the API"}</caption><thead><tr><th scope="col">Gate number</th><th scope="col">Terminal</th><th scope="col">Airport</th><th scope="col">Actions</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}><th scope="row" data-label="Gate number">{row.gateNumber}</th><td data-label="Terminal">{row.terminal}</td><td data-label="Airport">{row.airportCode}</td><td data-label="Actions"><div className="admin-actions"><button disabled={!!editing || busy} className="secondary-button" aria-label={`Edit ${row.airportCode} / ${row.terminal} / ${row.gateNumber}`} onClick={() => { setEditing(row); setDeleting(null); setError(''); setNotice('') }}>Edit</button><button disabled={!!editing || busy} className="text-danger" aria-label={`Delete ${row.airportCode} / ${row.terminal} / ${row.gateNumber}`} onClick={event => { deleteTrigger.current = event.currentTarget; setDeleting(row); setError(''); setNotice('') }}>Delete</button></div></td></tr>)}</tbody></table>}
    </section>}
  </>
}
