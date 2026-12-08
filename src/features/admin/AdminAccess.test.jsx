import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import AdminAccess from './AdminAccess'
import { signOut } from '../../lib/admin-session'

afterEach(() => { act(() => signOut()); vi.unstubAllEnvs(); vi.useRealTimers() })
function renderAccess() {
  return render(<MemoryRouter initialEntries={['/management/airports']}><Routes><Route path="/management" element={<AdminAccess />}><Route path="airports" element={<h1>Protected records</h1>} /></Route></Routes></MemoryRouter>)
}
it('does not offer login without explicit API configuration', () => {
  vi.stubEnv('VITE_ADMIN_API_BASE_URL', '')
  renderAccess()
  expect(screen.getByRole('alert')).toHaveTextContent('Administration API is not configured.')
  expect(screen.queryByRole('button', { name: 'Sign in' })).not.toBeInTheDocument()
})
it('shows controlled failure and clears password before a successful retry and logout', async () => {
  vi.stubEnv('VITE_ADMIN_API_BASE_URL', '/api')
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 401 })).mockResolvedValueOnce(new Response(JSON.stringify({ accessToken: 'fixture-token', tokenType: 'Bearer', expiresIn: 900 }))))
  renderAccess()
  fireEvent.change(screen.getByLabelText('Administrator password'), { target: { value: 'fixture-password' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid administrator credentials.')
  expect(screen.getByLabelText('Administrator password')).toHaveValue('')
  fireEvent.change(screen.getByLabelText('Administrator password'), { target: { value: 'fixture-password' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(await screen.findByRole('heading', { name: 'Protected records' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  expect(screen.queryByText('Protected records')).not.toBeInTheDocument()
  expect(screen.getByLabelText('Administrator password')).toHaveValue('')
})
