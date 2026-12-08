import { useEffect, useRef, useState } from 'react'
import { flightDraft, flightFields, flightPayload, validateFlight } from '../../lib/flight-contract'

export default function FlightEditor({ record, lookups, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => flightDraft(record))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false), first = useRef(null), form = useRef(null)
  useEffect(() => { first.current?.focus() }, [])
  function change(key, value) {
    setDraft(previous => {
      const next = { ...previous, [key]: value }
      if (key === 'airlineId' && lookups.aircraft.find(row => row.id === Number(next.aircraftId))?.airlineId !== Number(value)) next.aircraftId = ''
      for (const [airport, gate] of [['originAirportId', 'departureGateId'], ['destinationAirportId', 'arrivalGateId']]) {
        if (key === airport && lookups.gates.find(row => row.id === Number(next[gate]))?.airportId !== Number(value)) next[gate] = ''
      }
      return next
    })
    setMessage('')
  }
  async function submit(event) {
    event.preventDefault()
    if (lock.current) return
    const invalid = validateFlight(draft, lookups)
    setErrors(invalid); setMessage('')
    if (Object.keys(invalid).length) { form.current.elements.namedItem(Object.keys(invalid)[0])?.focus(); return }
    lock.current = true; setBusy(true)
    try { await onSave(flightPayload(draft), record?.id) } catch (error) {
      setMessage(`${error.message}. Your draft has been kept.`); setErrors(error.errors || {})
      form.current?.elements.namedItem(Object.keys(error.errors || {})[0])?.focus()
    } finally { lock.current = false; setBusy(false) }
  }
  function options(field) {
    if (!field.source) return []
    let rows = lookups[field.source]
    if (field.key === 'aircraftId') rows = rows.filter(row => row.airlineId === Number(draft.airlineId))
    if (field.source === 'gates') rows = rows.filter(row => row.airportId === Number(draft[field.key === 'departureGateId' ? 'originAirportId' : 'destinationAirportId']))
    return rows
  }
  function label(source, row) {
    if (source === 'aircraft') return `${row.registrationNumber} — ${row.model}`
    if (source === 'gates') return `${row.gateNumber} · Terminal ${row.terminal}`
    return `${row.iataCode} — ${row.name}`
  }
  return <form ref={form} className="panel admin-form" noValidate onSubmit={submit}>
    <h2>{record ? 'Edit flight' : 'Add flight'}</h2><p>Enter departure and arrival in UTC. Gates may be left unassigned.</p>
    {message && <p role="alert" className="form-alert">{message}</p>}
    <fieldset disabled={busy} className="flight-fields"><legend className="visually-hidden">Flight details</legend>
      <div className="admin-form-grid">{flightFields.map((field, index) => {
        const id = `flight-${field.key}`
        const props = { id, name: field.key, required: !field.optional, value: draft[field.key], onChange: event => change(field.key, event.target.value), 'aria-invalid': !!errors[field.key], 'aria-describedby': errors[field.key] ? `${id}-error` : undefined }
        return <div className="admin-field" key={field.key}>
          <label htmlFor={id}>{field.label}{field.optional ? ' (optional)' : ''}</label>
          {field.source || field.options ? <select {...props}>
            {!field.options && <option value="">{field.optional ? 'Unassigned' : 'Choose…'}</option>}
            {field.options ? field.options.map(value => <option key={value}>{value}</option>) : options(field).map(row => <option key={row.id} value={String(row.id)}>{label(field.source, row)}</option>)}
          </select> : <input {...props} ref={index === 0 ? first : undefined} type={field.type || 'text'} step={field.type === 'datetime-local' ? '.001' : undefined} maxLength={field.key === 'flightNumber' ? 255 : undefined} />}
          {errors[field.key] && <span className="field-error" id={`${id}-error`}>{errors[field.key]}</span>}
        </div>
      })}</div>
      <div className="admin-actions"><button type="submit">{busy ? 'Saving…' : 'Save flight'}</button><button type="button" className="secondary-button" onClick={onCancel}>Cancel changes</button></div>
    </fieldset>
  </form>
}
