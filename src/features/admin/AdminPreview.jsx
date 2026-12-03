import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom'
import EntityForm from './EntityForm'
import { createPreviewData, definitions, deletionBlocker, fieldValue, recordLabel } from './admin-model'
import './admin.css'

function EntityPage({ data, setData }) {
  const { entity } = useParams()
  const definition = Object.hasOwn(definitions, entity) ? definitions[entity] : null
  const [query, setQuery] = useState('')
  const [displayState, setDisplayState] = useState('ready')
  const [saveOutcome, setSaveOutcome] = useState('success')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState('')
  const addButton = useRef(null)
  const cancelDelete = useRef(null)
  const deleteTrigger = useRef(null)
  useEffect(() => { if (deleting) cancelDelete.current?.focus() }, [deleting])
  if (!definition) return <section className="panel"><h1>Page not found</h1><Link to="/admin">Return to administration</Link></section>

  function finishForm() { setEditing(null); addButton.current?.focus() }
  function save(values, id) {
    if (saveOutcome !== 'success') return {
      validation: 'Preview validation rejection. Review the values and try again.',
      conflict: 'Preview conflict. No changes made; your draft has been kept.',
      error: 'Preview save failed. No changes made; try again.',
    }[saveOutcome]
    setData(previous => ({ ...previous, [entity]: id ? previous[entity].map(row => row.id === id ? { ...values, id } : row) : [...previous[entity], { ...values, id: Math.max(0, ...previous[entity].map(row => row.id)) + 1 }] }))
    setNotice(`Preview record ${id ? 'updated' : 'added'}. No server data changed.`)
    setDisplayState('ready')
    finishForm()
    return ''
  }
  const rows = data[entity].filter(row => definition.columns.map(key => fieldValue(entity, key, row, data)).join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const blocked = deleting ? deletionBlocker(entity, deleting.id, data) : ''

  return <>
    <div className="page-heading"><div><p className="eyebrow">ADMINISTRATION / DESIGN</p><h1>{definition.title}</h1></div>
      <button ref={addButton} disabled={displayState === 'loading'} onClick={() => { setEditing({}); setDeleting(null); setNotice('') }}>Add {definition.singular}</button></div>
    <details className="panel preview-controls"><summary>Review states</summary><div className="admin-form-grid">
      <div className="admin-field"><label htmlFor="display-state">Display state</label><select id="display-state" value={displayState} onChange={e => { setDisplayState(e.target.value); setNotice('') }}>
        <option value="ready">Populated list</option><option value="loading">Loading</option><option value="empty">Empty list</option><option value="error">List error</option>
      </select></div>
      <div className="admin-field"><label htmlFor="save-outcome">Save outcome</label><select id="save-outcome" value={saveOutcome} onChange={e => setSaveOutcome(e.target.value)}>
        <option value="success">Success</option><option value="validation">Validation rejection</option><option value="conflict">Conflict</option><option value="error">Server error</option>
      </select></div>
    </div></details>
    {notice && <p className="preview-notice" role="status">{notice}</p>}
    {editing && <EntityForm key={editing.id ?? 'new'} entity={entity} record={editing.id ? editing : null} data={data} onSave={save} onCancel={finishForm} />}
    {deleting && <section className="panel delete-confirmation" role="group" aria-label="Delete preview record">
      <h2>Remove this sample record?</h2><p>{recordLabel(entity, deleting, data)}</p>
      {blocked && <p role="alert">{blocked}</p>}
      <div className="admin-actions"><button ref={cancelDelete} className="secondary-button" onClick={() => { setDeleting(null); deleteTrigger.current?.focus() }}>Cancel deletion</button>
        <button className="danger-button" disabled={!!blocked} onClick={() => {
          setData(previous => ({ ...previous, [entity]: previous[entity].filter(row => row.id !== deleting.id) }))
          setDeleting(null); setNotice('Preview record removed. No server data changed.'); addButton.current?.focus()
        }}>Confirm delete</button></div>
    </section>}
    <section className="panel admin-data" aria-label={`${definition.title} sample list`}>
      <div className="admin-list-toolbar"><label htmlFor="admin-search">Search {entity}</label><input id="admin-search" type="search" value={query} onChange={e => setQuery(e.target.value)} /></div>
      {displayState === 'loading' && <p role="status">Loading sample records…</p>}
      {displayState === 'error' && <div><p role="alert">Preview list error. Sample records could not be loaded.</p><button onClick={() => setDisplayState('ready')}>Retry preview</button></div>}
      {(displayState === 'empty' || (displayState === 'ready' && !rows.length)) && <p>{query ? 'No matching records.' : 'No sample records. Add a record to preview the form.'}</p>}
      {displayState === 'ready' && rows.length > 0 && <table className="admin-table"><caption className="visually-hidden">{definition.title} sample records</caption>
        <thead><tr>{definition.columns.map(key => <th key={key} scope="col">{definition.fields.find(f => f.key === key).label}</th>)}<th scope="col">Actions</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}>
          {definition.columns.map((key, index) => index === 0 ? <th scope="row" key={key} data-label={definition.fields.find(f => f.key === key).label}>{fieldValue(entity, key, row, data)}</th> : <td key={key} data-label={definition.fields.find(f => f.key === key).label}>{fieldValue(entity, key, row, data)}</td>)}
          <td data-label="Actions"><div className="admin-actions"><button className="secondary-button" aria-label={`Edit ${recordLabel(entity, row, data)}`} onClick={() => { setEditing(row); setDeleting(null); setNotice('') }}>Edit</button>
            <button className="text-danger" aria-label={`Delete ${recordLabel(entity, row, data)}`} onClick={event => { deleteTrigger.current = event.currentTarget; setDeleting(row); setEditing(null); setNotice('') }}>Delete</button></div></td>
        </tr>)}</tbody>
      </table>}
    </section>
  </>
}

export default function AdminPreview() {
  const [data, setData] = useState(createPreviewData)
  const [resetVersion, setResetVersion] = useState(0)
  const location = useLocation()
  return <>
    <section className="preview-banner" aria-label="Design preview"><div><strong>Administration design preview</strong>
      <p>Sample records only. Changes are temporary and reset when you reload or leave administration. No server data is changed.</p></div>
      <button className="secondary-button" onClick={() => { setData(createPreviewData()); setResetVersion(v => v + 1) }}>Reset sample data</button>
    </section>
    <nav className="admin-tabs" aria-label="Administration pages"><NavLink to="/admin" end>Overview</NavLink>
      {Object.entries(definitions).map(([key, value]) => <NavLink to={`/admin/${key}`} key={key}>{value.title}</NavLink>)}
    </nav>
    <p><Link to="/management/airports">Open connected airport management</Link> · Saves to the configured final API; preview forms below remain temporary.</p>
    <p><Link to="/management/airlines">Open connected airline management</Link> · Saves to the configured final API.</p>
    <p><Link to="/management/aircraft">Open connected aircraft management</Link> · Uses airlines from the configured final API.</p>
    <p><Link to="/management/gates">Open connected gate management</Link> · Uses airports from the configured final API.</p>
    <p><Link to="/management/flights">Open connected flight management</Link> · Uses related records and UTC schedules from the configured final API.</p>
    <Routes>
      <Route index element={<><div className="page-heading"><div><p className="eyebrow">OPERATIONS</p><h1>Administration</h1><p>Explore proposed forms and workflows for the five management areas.</p></div></div>
        <section className="admin-list" aria-label="Management scope">{Object.entries(definitions).map(([key, value]) => <article className="panel admin-row" key={key}>
          <div><h2><Link to={`/admin/${key}`}>{value.title}</Link></h2><p>{data[key].length} sample records · create, edit and delete preview</p></div><span className="badge">Design preview</span>
        </article>)}</section></>} />
      <Route path=":entity" element={<EntityPage key={`${location.pathname}-${resetVersion}`} data={data} setData={setData} />} />
      <Route path="*" element={<section className="panel"><h1>Page not found</h1><Link to="/admin">Return to administration</Link></section>} />
    </Routes>
  </>
}
