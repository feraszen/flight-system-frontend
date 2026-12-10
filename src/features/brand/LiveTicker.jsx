import { useEffect, useState } from 'react'
import { formatLocalFetchTime } from './live-feeds'
import TickerIcon from './TickerIcon'
import { flightStatuses } from '../../lib/flight-contract'
import { FlightStatusBadge } from '../flights/FlightPresentation'

const iconPattern = /(☀|🌤|☁|🌧|🌫|🌨|⛈|💨|🛫|🛬|⏱|✖|✈|🎫|◇)/u
const flightTokenPattern = /(\b(?:SCHEDULED|CANCELLED|ARRIVED|BOARDING|DELAYED|DEPARTED)\b|🛫|🛬|⏱|✖|✈|🎫)/u

export default function LiveTicker({ weather = false, load, interval }) {
  const [paused, setPaused] = useState(false)
  const [feed, setFeed] = useState({ status: 'loading', items: [], updatedAt: null })
  useEffect(() => {
    let disposed = false, running = false, timer, controller
    async function refresh() {
      if (disposed || running) return
      clearTimeout(timer)
      if (document.visibilityState === 'hidden') { timer = setTimeout(refresh, interval); return }
      running = true
      controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 15000)
      try {
        const items = await load(controller.signal)
        if (controller.signal.aborted) throw new Error('Feed timeout')
        if (!disposed) setFeed({ status: 'ready', items, updatedAt: new Date().toISOString() })
      } catch {
        if (!disposed) setFeed(previous => ({ ...previous, status: previous.updatedAt ? 'stale' : 'error' }))
      } finally {
        clearTimeout(timeout)
        running = false
        if (!disposed) timer = setTimeout(refresh, interval)
      }
    }
    const resume = () => { if (document.visibilityState === 'visible') refresh() }
    refresh()
    document.addEventListener('visibilitychange', resume)
    return () => { disposed = true; clearTimeout(timer); controller?.abort(); document.removeEventListener('visibilitychange', resume) }
  }, [load, interval])
  const label = weather ? '24h weather' : 'Flight updates'
  const updated = feed.updatedAt ? formatLocalFetchTime(feed.updatedAt) : ''
  const text = feed.items.length ? feed.items.join('   •   ') : feed.status === 'error' ? `${weather ? 'Weather' : 'Flight updates'} unavailable. Retrying automatically.` : `Loading ${weather ? '24-hour forecasts' : 'project flight updates'}…`
  return <section className={`brand-ticker ${weather ? 'weather' : 'aviation'}`} aria-label={label}>
    <div className="ticker-source"><strong>{label}</strong><small>{feed.status === 'stale' ? 'STALE · ' : ''}{updated ? <>Updated <time dateTime={feed.updatedAt}>{updated.slice(0, 10)}{' '}<span className="ticker-local-time">{updated.slice(11)}</span></time></> : feed.status === 'error' ? 'Unavailable' : 'Connecting…'}</small></div>
    <div className="ticker-window" tabIndex={0} role="group" aria-label={`${label} feed — scroll to read`}><p className={paused ? 'paused' : ''} style={{ animationDuration: `${Math.max(45, text.length / 10)}s` }}>{text.split(weather ? iconPattern : flightTokenPattern).map((part, index) => !weather && flightStatuses.includes(part) ? <FlightStatusBadge status={part} key={index} /> : iconPattern.test(part) ? <span className="ticker-icon" aria-hidden="true" key={index}><TickerIcon symbol={part} /></span> : part)}</p></div>
    <button aria-label={`${paused ? 'Resume' : 'Pause'} ${label.toLowerCase()}`} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? '▶' : 'Ⅱ'}</button>
  </section>
}
