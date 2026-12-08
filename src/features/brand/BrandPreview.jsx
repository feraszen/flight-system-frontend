import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import FlightBoard from '../flights/FlightBoard'
import AdminAccess from '../admin/AdminAccess'
import AdminDesignPreview from '../admin/AdminDesignPreview'
import AdminPreview from '../admin/AdminPreview'
import AirportManagement from '../admin/AirportManagement'
import AirlineManagement from '../admin/AirlineManagement'
import AircraftManagement from '../admin/AircraftManagement'
import GateManagement from '../admin/GateManagement'
import FlightManagement from '../admin/FlightManagement'
import LiveTicker from './LiveTicker'
import NavigationIcon from './NavigationIcon'
import { loadAirportWeather, summarizeFlights } from './live-feeds'
import './brand-preview.css'

const base = ''
const brand = 'Sky Link SMART AIRPORT & TRAVEL MANAGEMENT'
const projectWebsite = 'https://chore-amplify-cloud-deployment.d2jmk986i9inik.amplifyapp.com/'
const copyrightYear = new Date().getFullYear()
function ExternalTraffic() {
  return <a className="traffic-link" href="https://globe.airplanes.live/" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">◎</span><span><strong>Explore global air traffic ↗</strong><small>globe.airplanes.live · External website</small></span></a>
}
function Home({ loadAirports }) {
  const [airports, setAirports] = useState([]), [state, setState] = useState('loading')
  useEffect(() => {
    const controller = new AbortController()
    loadAirports(controller.signal).then(rows => { if (!controller.signal.aborted) { setAirports(rows); setState('ready') } }).catch(() => { if (!controller.signal.aborted) setState('error') })
    return () => controller.abort()
  }, [loadAirports])
  return <>
    <section className="brand-hero"><div><p className="eyebrow">WELCOME TO SKY LINK</p><h1>Your airport network.<br />One connected view.</h1><p>Explore flight information and manage airport resources in one place.</p><div className="brand-cta"><Link className="brand-button" to={`${base}/arrivals`}>View arrivals</Link><Link className="brand-button outline" to={`${base}/departures`}>View departures</Link></div></div>
      <figure className="network-art"><svg viewBox="0 0 450 210" role="img" aria-label="Illustrative YYZ DXB FRA network, not live tracking"><path d="M60 160 Q225 -70 390 160 Q225 225 60 160" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 7" />{[[60,160,'YYZ'],[225,40,'DXB'],[390,160,'FRA']].map(([x,y,label]) => <g key={label}><rect x={x-43} y={y-23} width="86" height="46" rx="12" fill="#f5faf7" stroke="currentColor" /><text x={x} y={y+7} textAnchor="middle" fill="currentColor" fontSize="23" fontWeight="700">{label}</text></g>)}</svg><figcaption>Illustrative network · Actual airports load from the API</figcaption></figure>
    </section>
    <section className="brand-cards" aria-label="Explore Sky Link">{[['↙','Arrivals','Find flights arriving at your airport.','arrivals'],['↗','Departures','Check schedules, gates and flight status.','departures'],['⌂','Administration','Secure management of airports, airlines, aircraft, gates and flights.','management/airports']].map(([icon,title,text,path]) => <Link className="brand-card" to={`${base}/${path}`} key={title}><span className="card-icon" aria-hidden="true">{icon}</span><div><h2>{title}</h2><p>{text}</p><strong>{title === 'Administration' ? 'Administrator sign in' : `Explore ${title.toLowerCase()}`} →</strong></div></Link>)}</section>
    <section className="airport-strip" aria-label="Available airports"><strong>Explore our airports</strong>{state === 'ready' && airports.map(airport => <Link key={airport.id} to={`${base}/arrivals?airport=${airport.id}`} title={airport.name}>{airport.iataCode} · {airport.city}</Link>)}{state === 'loading' && <span>Loading available airports…</span>}{state === 'error' && <span>Airport connection unavailable. Open Arrivals to retry.</span>}{state === 'ready' && !airports.length && <span>No airports available.</span>}</section>
    <ExternalTraffic />
  </>
}
function About() {
  return <div className="about-page">
    <div className="about-heading"><p className="eyebrow">ABOUT SKY LINK · ACADEMIC PROJECT</p><h1>About us</h1><p className="about-tagline">Connecting airport information. Built for learning.</p><p>An academic full-stack application developed for the Semester 4 Final Sprint.</p></div>
    <div className="founder-grid">{[['FZ','Feras Zen','Frontend & UI/UX','React interfaces, responsive design, API integration, frontend testing and documentation.'],['DD','Darrell Declaro','Backend & DevOps','Java Spring Boot API, MySQL, backend testing, Docker and AWS deployment.']].map(([initials,name,role,text]) => <article className="panel founder" key={name}><span className="initials" aria-hidden="true">{initials}</span><div><h2>{name}</h2><strong>{role}</strong><p>{text}</p></div></article>)}</div>
    <section className="academic-notice" aria-labelledby="academic-notice-heading"><NavigationIcon name="about" /><div><h2 id="academic-notice-heading">Academic demonstration only</h2><p>Sky Link is an academic software development project. The contact details below are for academic demonstration only and are not configured as contact channels for this project.</p></div></section>
    <dl className="demo-contact-details"><div><dt>Website</dt><dd>skylink.ca</dd></div><div><dt>Email</dt><dd>info@skylink.com</dd></div><div><dt>Phone</dt><dd>+1 (709) 999-9999</dd></div></dl>
    <div className="project-website"><a className="brand-button" href={projectWebsite} target="_blank" rel="noopener noreferrer">Visit project website</a><p className="fine-print">Hosted on AWS Amplify</p></div>
    <ExternalTraffic />
  </div>
}
function Documentation() {
  return <section className="panel"><h1>Project documentation</h1><p>Semester 4 Final Sprint academic full-stack project. <a href={projectWebsite} target="_blank" rel="noopener noreferrer">Visit the deployed Sky Link website ↗</a></p><p>The illustrative domain, email and phone shown on About us are for academic demonstration only; they are not active project contact channels.</p><p>Academic software project by Feras Zen and Darrell Declaro. Flight records come from the configured project API. Flight updates poll the project API every minute and are labelled demo records, not worldwide flight news. The weather ticker displays 24-hour model forecasts from Open-Meteo, refreshed every 30 minutes, with source, forecast period and fetch time.</p><p>Administrator sessions use memory-only JWTs; reloading requires signing in again. Never share passwords or tokens.</p><ul><li><a href="https://github.com/feraszen/flight-system-frontend" target="_blank" rel="noopener noreferrer">Frontend repository and README ↗</a></li><li><a href="https://github.com/dralodrec/Flight-Management-System-with-Docker-API-AWS" target="_blank" rel="noopener noreferrer">Backend repository and API documentation ↗</a></li></ul><p>Existing project tests and deployment documentation remain in the repositories. Forecasts are not airport instrument observations or aviation briefing products. This application is an academic demonstration.</p></section>
}
function Footer() {
  const [notice, setNotice] = useState('')
  return <footer className="brand-footer"><div className="footer-columns"><div><span className="brand-logo footer-brand-mark" aria-hidden="true"><img src="/brand-preview/skylink-transparent.png" alt="" /></span><h2>Sky Link</h2><strong>SMART AIRPORT & TRAVEL MANAGEMENT</strong><p>An academic software development project.</p></div><div className="footer-links"><Link to={`${base}/about`}>About us</Link><Link to={`${base}/documentation`}>Documentation</Link><a href="https://github.com/feraszen/flight-system-frontend" target="_blank" rel="noopener noreferrer">Project repository ↗</a><span>Feras Zen & Darrell Declaro</span><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Weather data: Open-Meteo ↗</a></div><div><p>Follow us — demo links</p><div className="social-buttons">{[['Facebook','f'],['Instagram','◎'],['LinkedIn','in'],['YouTube','▶']].map(([name,icon]) => <button key={name} aria-label={`${name} — demo only`} onClick={() => setNotice(`${name} is for demonstration only; no social account is connected.`)}>{icon}</button>)}</div>{notice && <p role="status">{notice}</p>}</div></div><div className="footer-bottom"><span>© {copyrightYear} {brand}. All rights reserved.</span><span>Academic demonstration</span><a href="#preview-top">Back to top ↑</a></div></footer>
}
export default function BrandPreview({ loadAirports, loadFlights, loadWeather = loadAirportWeather }) {
  const headerRef = useRef(null)
  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.getPropertyValue('--skylink-header-height')
    const update = () => root.style.setProperty('--skylink-header-height', `${Math.ceil(headerRef.current?.getBoundingClientRect().height || 0)}px`)
    update()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    if (observer) observer.observe(headerRef.current)
    else window.addEventListener('resize', update)
    return () => {
      observer?.disconnect(); window.removeEventListener('resize', update)
      if (previous) root.style.setProperty('--skylink-header-height', previous)
      else root.style.removeProperty('--skylink-header-height')
    }
  }, [])
  const loadFlightUpdates = useCallback(async signal => summarizeFlights(await loadFlights(signal)), [loadFlights])
  const { pathname, search } = useLocation()
  const legacySandbox = pathname === '/admin' || pathname.startsWith('/admin/')
  const designSandbox = pathname.startsWith('/preview/admin-design') || pathname === '/admin' || pathname.startsWith('/admin/')
  const initialAirportId = new URLSearchParams(search).get('airport') || ''
  return <div className="brand-preview" id="preview-top"><a className="skip-link" href="#preview-main">Skip to content</a><header ref={headerRef} className="brand-header"><Link className="brand-logo" to="/" aria-label="Sky Link home"><img src="/brand-preview/skylink-transparent.png" alt="Sky Link SMART AIRPORT & TRAVEL MANAGEMENT" /></Link><nav aria-label="Main navigation">{[['Home','home'],['Arrivals','arrivals'],['Departures','departures'],['Administration','management/airports'],['About us','about']].map(([name,path]) => <NavLink key={path} to={path === 'home' ? '/' : `${base}/${path}`} end={path === 'home'}><NavigationIcon name={path} /><span>{name}</span></NavLink>)}</nav>{designSandbox && <span className="preview-label">DESIGN PREVIEW</span>}</header>{!legacySandbox && <><LiveTicker load={loadFlightUpdates} interval={60000} /><LiveTicker weather load={loadWeather} interval={1800000} /></>}<main id="preview-main" className="brand-main"><Routes>
    <Route path="/" element={<Home loadAirports={loadAirports} />} /><Route path="/home" element={<Home loadAirports={loadAirports} />} />
    <Route path="/arrivals" element={<FlightBoard key={search} initialAirportId={initialAirportId} direction="arrivals" loadAirports={loadAirports} loadFlights={loadFlights} />} /><Route path="/departures" element={<FlightBoard key={search} initialAirportId={initialAirportId} direction="departures" loadAirports={loadAirports} loadFlights={loadFlights} />} />
    <Route path="/admin/*" element={<AdminPreview />} />
    <Route path="/preview/admin-design/*" element={<AdminDesignPreview />} />
    <Route path="/about" element={<About />} /><Route path="/documentation" element={<Documentation />} />
    <Route path="/management" element={<div className="connected-management"><AdminAccess basePath="/management" workspace /></div>}><Route path="airports" element={<AirportManagement />} /><Route path="airlines" element={<AirlineManagement branded />} /><Route path="aircraft" element={<AircraftManagement branded prerequisiteHref="/management/airlines" />} /><Route path="gates" element={<GateManagement branded prerequisiteHref="/management/airports" />} /><Route path="flights" element={<FlightManagement branded prerequisiteHref="/management/airports" />} /></Route>
    <Route path="*" element={<section className="panel"><h1>Page not found</h1><p>Use the navigation in the header to continue.</p><Link to="/">Return Home</Link></section>} />
    </Routes></main><Footer /></div>
}
