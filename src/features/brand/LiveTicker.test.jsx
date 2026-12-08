import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import LiveTicker from './LiveTicker'

afterEach(() => vi.useRealTimers())
it('uses the same status badges as flight tables inside flight updates', async () => {
  const statuses = ['SCHEDULED', 'CANCELLED', 'ARRIVED', 'BOARDING', 'DELAYED', 'DEPARTED']
  render(<LiveTicker load={vi.fn().mockResolvedValue([statuses.join(' · ')])} interval={60000} />)
  for (const status of statuses) expect(await screen.findByText(status)).toHaveClass(`flight-status--${status.toLowerCase()}`)
})
it('refreshes records, retains the last successful result as stale on failure and aborts on unmount', async () => {
  vi.useFakeTimers()
  const load = vi.fn().mockResolvedValueOnce(['AC101 · DELAYED']).mockRejectedValue(new Error('Offline'))
  const view = render(<LiveTicker load={load} interval={60000} />)
  await act(async () => {})
  expect(screen.getByRole('region', { name: 'Flight updates' })).toHaveTextContent('AC101 · DELAYED')
  expect(screen.queryByText(/Project API · demo records/)).not.toBeInTheDocument()
  await act(async () => { await vi.advanceTimersByTimeAsync(60000) })
  expect(load).toHaveBeenCalledTimes(2)
  expect(screen.getByText(/STALE/)).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Flight updates' })).toHaveTextContent('AC101 · DELAYED')
  view.unmount()
  expect(load.mock.calls[1][0].aborted).toBe(true)
  await act(async () => { await vi.advanceTimersByTimeAsync(60000) })
  expect(load).toHaveBeenCalledTimes(2)
})
it('reports unavailable data without claiming a live result', async () => {
  render(<LiveTicker weather load={vi.fn().mockRejectedValue(new Error('Offline'))} interval={1800000} />)
  expect(await screen.findByText(/Weather unavailable/)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Open-Meteo/ })).not.toBeInTheDocument()
})
it('pauses requests in a hidden tab and refreshes when visible', async () => {
  vi.useFakeTimers()
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
  const load = vi.fn().mockResolvedValue(['AC101'])
  render(<LiveTicker load={load} interval={60000} />)
  await act(async () => { await vi.advanceTimersByTimeAsync(60000) })
  expect(load).not.toHaveBeenCalled()
  visibility.mockReturnValue('visible')
  await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
  expect(load).toHaveBeenCalledTimes(1)
  visibility.mockRestore()
})
it('aborts a stalled request at 15 seconds and recovers on the next poll', async () => {
  vi.useFakeTimers()
  const load = vi.fn().mockImplementationOnce(signal => new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('Timeout'))))).mockResolvedValue(['Recovered project record'])
  render(<LiveTicker load={load} interval={60000} />)
  await act(async () => { await vi.advanceTimersByTimeAsync(15000) })
  expect(load.mock.calls[0][0].aborted).toBe(true)
  expect(screen.getByText(/Flight updates unavailable/)).toBeInTheDocument()
  await act(async () => { await vi.advanceTimersByTimeAsync(60000) })
  expect(screen.getByText('Recovered project record')).toBeInTheDocument()
})
