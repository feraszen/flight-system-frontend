import { Navigate, useLocation } from 'react-router-dom'
import { listAirports, listFlights } from './lib/api'
import BrandPreview from './features/brand/BrandPreview'

export default function App({ loadAirports = listAirports, loadFlights = listFlights, loadWeather }) {
  const { pathname, search, hash } = useLocation()
  // Keep the explicitly local-only administration sandbox at its existing URL.
  const sandbox = pathname === '/preview/admin-design' || pathname.startsWith('/preview/admin-design/')
  if (!sandbox && (pathname === '/preview' || pathname.startsWith('/preview/'))) {
    const path = pathname.slice('/preview'.length)
    const destination = !path || path === '/' || path === '/home' || path === '/home/' ? '/' : path
    return <Navigate replace to={`${destination}${search}${hash}`} />
  }
  if (pathname === '/home' || pathname === '/home/') return <Navigate replace to={`/${search}${hash}`} />
  return <BrandPreview loadAirports={loadAirports} loadFlights={loadFlights} loadWeather={loadWeather} />
}
