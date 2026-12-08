import { useEffect, useRef, useState } from 'react'
import { airlineFields, createAirlineAdminApi } from '../../lib/airline-admin-api'
import { AirlineIdentity } from '../flights/FlightPresentation'
import './admin.css'

const labels = { name: 'Name', iataCode: 'IATA code', country: 'Country' }
const configuredApi = import.meta.env.VITE_ADMIN_API_BASE_URL ? createAirlineAdminApi(import.meta.env.VITE_ADMIN_API_BASE_URL) : null
const blank = () => Object.fromEntries(airlineFields.map(key => [key, '']))

function AirlineEditor({ record, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => record ? Object.fromEntries(airlineFields.map(key => [key, record[key]])) : blank())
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
    const values = Object.fromEntries(airlineFields.map(key => [key, draft[key].trim()]))
    values.iataCode = values.iataCode.toUpperCase()
    const invalid = Object.fromEntries(airlineFields.filter(key => !values[key]).map(key => [key, `${labels[key]} is required.`]))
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
    <h2>{record ? 'Edit airline' : 'Add airline'}</h2>
    {message && <p role="alert" className="form-alert">{message}</p>}
    <fieldset disabled={busy} style={{ border: 0, padding: 0, minWidth: 0 }}><legend className="visually-hidden">Airline details</legend>
      <div className="admin-form-grid">{airlineFields.map((key, index) => <div className="admin-field" key={key}>
        <label htmlFor={`airline-${key}`}>{labels[key]}</label>
        <input ref={index === 0 ? first : undefined} id={`airline-${key}`} name={key} required value={draft[key]} onChange={event => setDraft(previous => ({ ...previous, [key]: event.target.value }))} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `airline-${key}-error` : undefined} />
        {errors[key] && <span id={`airline-${key}-error`} className="field-error">{errors[key]}</span>}
      </div>)}</div>
      <div className="admin-actions"><button type="submit">{busy ? 'Saving…' : 'Save airline'}</button><button type="button" className="secondary-button" onClick={onCancel}>Cancel changes</button></div>
    </fieldset>
  </form>
}

export default function AirlineManagement({ api = configuredApi, preview = false, branded = false }) {
  const [rows, setRows] = useState([])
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
    if (!api) return
    const controller = new AbortController()
    api.list(controller.signal).then(records => { if (!controller.signal.aborted) { setRows(records); setStatus('ready') } }).catch(reason => { if (!controller.signal.aborted) { setError(reason.message); setStatus('error') } })
    return () => controller.abort()
  }, [api, attempt])
  if (!api) return <section className="panel"><h1>Connected airline management</h1><p>Set VITE_ADMIN_API_BASE_URL to Darrell’s final API base URL including /api, then restart Vite. The sample administration remains available separately.</p></section>
  function closeForm() { setEditing(null); add.current?.focus() }
  async function save(values, id) {
    const saved = id ? await api.update(id, values) : await api.create(values)
    setRows(previous => id ? previous.map(row => row.id === id ? saved : row) : [...previous, saved])
    setNotice(preview ? 'Airline saved in this preview. No cloud data changed.' : 'Airline saved by the API. Refresh the list to verify persisted data.'); closeForm()
  }
  async function remove() {
    if (deleteLock.current) return
    deleteLock.current = true; setBusy(true); setError('')
    try {
      await api.remove(deleting.id)
      setRows(previous => previous.filter(row => row.id !== deleting.id)); setDeleting(null)
      setNotice(preview ? 'Airline removed from this preview. No cloud data changed.' : 'Airline deleted by the API.'); add.current?.focus()
    } catch (reason) { setError(reason.message) } finally { deleteLock.current = false; setBusy(false) }
  }
  const visible = rows.filter(row => airlineFields.some(key => row[key].toLowerCase().includes(query.trim().toLowerCase())))
  return <>
    <div className="page-heading"><div><p className="eyebrow">{preview ? 'ADMINISTRATION / DESIGN PREVIEW' : 'CONNECTED ADMINISTRATION'}</p><h1>Manage airlines</h1><p>{preview ? "Changes stay in this preview only." : "Changes are saved to the configured API."}</p></div><button ref={add} disabled={status !== 'ready' || busy || !!editing} onClick={() => { setEditing({}); setDeleting(null); setNotice(''); setError('') }}>Add airline</button></div>
    {notice && <p role="status" className="preview-notice">{notice}</p>}
    {error && <p role="alert" className="form-alert">{error}</p>}
    {status === 'loading' && <p role="status">Loading airlines…</p>}
    {status === 'error' && <button onClick={() => { setStatus('loading'); setError(''); setAttempt(value => value + 1) }}>Retry</button>}
    {editing && <AirlineEditor key={editing.id ?? 'new'} record={editing.id ? editing : null} onSave={save} onCancel={closeForm} />}
    {deleting && <section className="panel delete-confirmation" role="group" aria-label="Delete airline"><h2>Delete {deleting.iataCode}?</h2><p>{preview ? "This removes the record from this preview only. Referenced records may be rejected." : 'This removes the airline from the API. Referenced airlines may be rejected.'}</p><div className="admin-actions"><button ref={cancelDelete} disabled={busy} className="secondary-button" onClick={() => { setDeleting(null); setError(''); deleteTrigger.current?.focus() }}>Cancel deletion</button><button disabled={busy} className="danger-button" onClick={remove}>{busy ? 'Deleting…' : 'Confirm delete'}</button></div></section>}
    {status === 'ready' && <section className="panel"><div className="admin-list-toolbar"><label htmlFor="airline-search">Search airlines</label><input id="airline-search" type="search" value={query} onChange={event => setQuery(event.target.value)} /><button className="secondary-button" disabled={!!editing || !!deleting || busy} onClick={() => { setStatus('loading'); setError(''); setNotice(''); setAttempt(value => value + 1) }}>Refresh list</button></div>
      {!visible.length ? <p>{query ? 'No matching airlines.' : 'No airlines yet. Add an airline to begin.'}</p> : <table className="admin-table"><caption className="visually-hidden">{preview ? "Airlines design preview records" : "Airlines from the API"}</caption><thead><tr><th scope="col">IATA code</th><th scope="col">Name</th><th scope="col">Country</th><th scope="col">Actions</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}><th scope="row" data-label="IATA code">{row.iataCode}</th><td data-label="Name">{preview || branded ? <AirlineIdentity name={row.name} /> : row.name}</td><td data-label="Country">{row.country}</td><td data-label="Actions"><div className="admin-actions"><button disabled={!!editing || busy} className="secondary-button" aria-label={`Edit ${row.iataCode}`} onClick={() => { setEditing(row); setDeleting(null); setError(''); setNotice('') }}>Edit</button><button disabled={!!editing || busy} className="text-danger" aria-label={`Delete ${row.iataCode}`} onClick={event => { deleteTrigger.current = event.currentTarget; setDeleting(row); setError(''); setNotice('') }}>Delete</button></div></td></tr>)}</tbody></table>}
    </section>}
  </>
}
