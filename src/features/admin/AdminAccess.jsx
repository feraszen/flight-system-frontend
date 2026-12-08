import { useState, useSyncExternalStore } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { getSession, signIn, signOut, subscribeSession } from '../../lib/admin-session'
import ConnectedAdminWorkspace from './ConnectedAdminWorkspace'
import './admin.css'

export default function AdminAccess({ basePath = '/management', workspace = false }) {
  const session = useSyncExternalStore(subscribeSession, getSession)
  const [username, setUsername] = useState('admin'), [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const root = import.meta.env.VITE_ADMIN_API_BASE_URL
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try { await signIn(root, username.trim(), password) }
    catch (reason) { setError(reason instanceof TypeError ? 'Unable to sign in. Check the API connection and try again.' : reason.message) }
    finally { setPassword(''); setBusy(false) }
  }
  if (!session) return <section className="panel admin-access" aria-label="Administrator sign in">
    <h1>Administrator sign in</h1>
    <p>Sign in to manage airports, airlines, aircraft, gates and flights. Public flight boards remain available without signing in.</p>
    <p>Your session ends when you reload, sign out or the token expires. Unsaved changes are discarded when the session ends.</p>
    {!root ? <p role="alert">Administration API is not configured.</p> : <form onSubmit={submit}>
      {error && <p role="alert" className="form-alert">{error}</p>}
      <div className="admin-form-grid">
        <div className="admin-field"><label htmlFor="admin-username">Administrator username</label><input id="admin-username" autoComplete="username" required maxLength={255} value={username} onChange={event => setUsername(event.target.value)} disabled={busy} /></div>
        <div className="admin-field"><label htmlFor="admin-password">Administrator password</label><input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} disabled={busy} /></div>
      </div><button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>}
  </section>
  return <>
    <section className="panel admin-actions" aria-label="Administrator session"><span>Signed in as {session.username}</span><button className="secondary-button" onClick={() => { signOut(); setError('') }}>Sign out</button></section>
    {!workspace && <nav className="admin-tabs" aria-label="Management navigation">{['airports', 'airlines', 'aircraft', 'gates', 'flights'].map(resource => <NavLink key={resource} to={`${basePath}/${resource}`}>{resource[0].toUpperCase() + resource.slice(1)}</NavLink>)}</nav>}
    {workspace ? <ConnectedAdminWorkspace basePath={basePath}><Outlet /></ConnectedAdminWorkspace> : <Outlet />}
  </>
}
