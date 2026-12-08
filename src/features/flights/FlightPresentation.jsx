import { useState } from 'react'
import { flightStatuses } from '../../lib/flight-contract'
import './flight-presentation.css'

const airlineLogos = {
  'air canada': 'AC', lufthansa: 'LH', emirates: 'EK', westjet: 'WS',
  'porter airlines': 'PD', 'air transat': 'TS', 'sunwing airlines': 'WG',
}

export function FlightStatusBadge({ status }) {
  const style = flightStatuses.includes(status) ? status.toLowerCase() : 'unknown'
  return <span className={`flight-status flight-status--${style}`} data-flight-status={status}>{status}</span>
}

export function AirlineIdentity({ name = 'Unknown airline' }) {
  const [failedLogo, setFailedLogo] = useState(null)
  const code = airlineLogos[name.trim().toLowerCase().replace(/\s+/g, ' ')]
  const logo = code ? `/airlines/${code}.png` : null
  return <span className="airline-identity">
    {logo && failedLogo !== logo ? <img src={logo} width="32" height="32" alt="" loading="lazy" decoding="async" onError={() => setFailedLogo(logo)} /> : <span className="airline-placeholder" aria-hidden="true">✈</span>}
    <span>{name}</span>
  </span>
}
