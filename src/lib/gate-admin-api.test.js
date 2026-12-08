import { expect, it, vi } from 'vitest'
import { createGateAdminApi } from './gate-admin-api'

const gate = { id: 17, gateNumber: 'A1', terminal: '1', airportId: 42, airportCode: 'YYZ' }
it('reads gates and sends cancellation signals', async () => {
  const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify([gate])))
  const signal = new AbortController().signal
  expect(await createGateAdminApi('/api/', fetcher).list(signal)).toEqual([gate])
  expect(fetcher).toHaveBeenCalledWith('/api/gates', expect.objectContaining({ signal }))
})
it('writes only gateNumber, terminal and numeric airportId', async () => {
  const fetcher = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify(gate), { status: 201 })))
  const api = createGateAdminApi('/api', fetcher)
  await api.create(gate); await api.update(17, gate)
  expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual({ gateNumber: 'A1', terminal: '1', airportId: 42 })
  expect(fetcher.mock.calls[1][0]).toBe('/api/gates/17')
})
it('deletes 204 and rejects unsafe ids without sending', async () => {
  const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  const api = createGateAdminApi('/api', fetcher)
  await api.remove(17)
  await expect(api.remove('../17')).rejects.toThrow('Invalid gate ID')
  expect(fetcher).toHaveBeenCalledTimes(1)
})
it.each([{ ...gate, airportId: '42' }, { ...gate, terminal: '' }, { ...gate, airportCode: null }])('rejects incompatible gate records', async row => {
  const api = createGateAdminApi('/api', vi.fn().mockResolvedValue(new Response(JSON.stringify([row]))))
  await expect(api.list()).rejects.toThrow('Unexpected gate response')
})
it('preserves referenced-gate reassignment errors', async () => {
  const api = createGateAdminApi('/api', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Referenced gate', errors: { airportId: 'Cannot reassign' } }), { status: 409 })))
  await expect(api.update(17, gate)).rejects.toMatchObject({ status: 409, errors: { airportId: 'Cannot reassign' } })
})
