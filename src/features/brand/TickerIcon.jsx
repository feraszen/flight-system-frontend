const cloud = <path d="M6 17a4 4 0 1 1 .9-7.9A6 6 0 0 1 18.6 8a4.5 4.5 0 0 1-.1 9H6Z" fill="#fff" stroke="#64748b" strokeWidth="1.4" />
const sun = <><circle cx="12" cy="12" r="4.5" fill="#facc15" stroke="#ca8a04" /><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" stroke="#eab308" strokeWidth="1.8" strokeLinecap="round" /></>

export default function TickerIcon({ symbol }) {
  const kind = { '☀': 'sun', '🌤': 'partly-cloudy', '☁': 'cloud', '🌧': 'rain', '🌫': 'fog', '🌨': 'snow', '⛈': 'storm', '💨': 'wind' }[symbol]
  if (!kind) return symbol
  return <svg className="ticker-weather-icon" data-icon={kind} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    {kind === 'sun' && sun}
    {kind === 'partly-cloudy' && <><g transform="translate(0 -1) scale(.75)">{sun}</g>{cloud}</>}
    {['cloud', 'rain', 'fog', 'snow', 'storm'].includes(kind) && cloud}
    {kind === 'rain' && <path d="m7 19-1 3m7-3-1 3m7-3-1 3" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />}
    {kind === 'snow' && <path d="M7 19v4m-2-2h4m7-2v4m-2-2h4" stroke="#0284c7" strokeWidth="1.7" strokeLinecap="round" />}
    {kind === 'storm' && <path d="m12 16-3 4h4l-1 3 6-5h-5l2-2Z" fill="#facc15" stroke="#b45309" strokeLinejoin="round" />}
    {kind === 'fog' && <path d="M3 20h18M6 23h12" stroke="#64748b" strokeWidth="1.7" strokeLinecap="round" />}
    {kind === 'wind' && <path d="M2 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M2 16h9a3 3 0 1 1-3 3" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" />}
  </svg>
}
