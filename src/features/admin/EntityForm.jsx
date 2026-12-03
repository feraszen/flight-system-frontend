import { useEffect, useRef, useState } from 'react'
import { definitions, normaliseDraft, recordLabel, validateDraft } from './admin-model'

export default function EntityForm({ entity, record, data, onSave, onCancel }) {
  const definition = definitions[entity]
  const [draft, setDraft] = useState(() => Object.fromEntries(definition.fields.map(f => [f.key, String(record?.[f.key] ?? '')])))
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const firstInput = useRef(null)
  useEffect(() => { firstInput.current?.focus() }, [])

  function change(key, value) {
    setDraft(previous => {
      const next = { ...previous, [key]: value }
      for (const side of ['departure', 'arrival']) {
        if (key === `${side}AirportId`) {
          const gate = data.gates.find(g => g.id === Number(next[`${side}GateId`]))
          if (gate?.airportId !== Number(value)) next[`${side}GateId`] = ''
        }
      }
      return next
    })
    setSaveError('')
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = validateDraft(entity, draft, data, record?.id)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      event.currentTarget.elements.namedItem(Object.keys(nextErrors)[0])?.focus()
      return
    }
    setSaveError(onSave(normaliseDraft(entity, draft), record?.id) || '')
  }

  return <form className="panel admin-form" noValidate onSubmit={submit} aria-label={`${record ? 'Edit' : 'Add'} ${definition.singular} preview`}>
    <h2>{record ? 'Edit' : 'Add'} {definition.singular}</h2>
    <p>Proposed fields for design review. Changes stay in this preview.</p>
    {(Object.keys(errors).length > 0 || saveError) && <div className="form-alert" role="alert">
      {saveError || 'Please fix the highlighted fields. Your draft has been kept.'}
    </div>}
    <div className="admin-form-grid">{definition.fields.map((f, index) => {
      const id = `admin-${entity}-${f.key}`
      const props = { id, name: f.key, ref: index === 0 ? firstInput : undefined, value: draft[f.key], onChange: e => change(f.key, e.target.value), required: f.required, 'aria-invalid': !!errors[f.key], 'aria-describedby': errors[f.key] ? `${id}-error` : undefined }
      let options = f.ref ? data[f.ref] : []
      if (entity === 'flights' && f.ref === 'gates') {
        const airportId = Number(draft[f.key === 'departureGateId' ? 'departureAirportId' : 'arrivalAirportId'])
        options = options.filter(g => g.airportId === airportId)
      }
      return <div className="admin-field" key={f.key}>
        <label htmlFor={id}>{f.label}{!f.required && <span> (optional)</span>}</label>
        {f.type === 'select' ? <select {...props}>
          <option value="">{f.required ? 'Choose…' : 'Unassigned'}</option>
          {f.options ? f.options.map(value => <option key={value}>{value}</option>) : options.map(row => <option key={row.id} value={String(row.id)}>{recordLabel(f.ref, row, data)}</option>)}
        </select> : <input {...props} type={f.type} min={f.type === 'number' ? 1 : undefined} step={f.type === 'number' ? 1 : undefined} />}
        {errors[f.key] && <span className="field-error" id={`${id}-error`}>{errors[f.key]}</span>}
      </div>
    })}</div>
    <div className="admin-actions"><button type="submit">Preview changes</button><button type="button" className="secondary-button" onClick={onCancel}>Cancel changes</button></div>
  </form>
}
