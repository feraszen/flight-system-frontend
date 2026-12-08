const paths = {
  home: <><path d="m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9" /></>,
  arrivals: <><path d="M3 21h18M4 7l3 1 5 7 7 2c3 1 3 3 0 3L5 15l-2-5 3 1" /></>,
  departures: <><path d="M3 21h18M3 13l3 1 6-4-2-6 3 1 3 4 4-1c3-1 4 1 1 3L7 17l-4-4Z" /></>,
  'management/airports': <><path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5" /></>,
  about: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7v.5" /></>,
}

export default function NavigationIcon({ name }) {
  return <svg className="navigation-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>
}
