import { useAccount } from './useAccount'
import { Language, AccountLink } from './AccountControls'
import { tr, setLanguage, getLanguage, languageKey } from './i18n'
import { BrowserRouter, Link, NavLink, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useState, useEffect, useRef, lazy, Suspense, Fragment } from 'react'
import {
  Sun,
  Moon,
  Menu,
  X,
  LockKeyhole,
  Link2,
  Mail,
  MessageSquare,
  Layers3,
  QrCode,
  Keyboard,
  BookOpen,
  FlaskConical,
  ShieldAlert,
  Settings,
} from 'lucide-react'
const DetectionCenter = lazy(() => import('./components/DetectionCenter'))
import { hiddenKey, totalsKey, historyKey, privateDefault } from './components/detection/storage'
import Commands from './Commands'
import { withAccountLock } from './accountLock'
import { quizRevision, loadProgress, progressKey, saveAnswer } from './academy/progress'
const activity = (name) => lazy(async () => ({default:(await import('./Activity'))[name]}))
const Dashboard=activity('Dashboard')
const History=activity('History')
const Preferences=activity('Preferences')
import './platform.css'

const Account = lazy(() => import('./Account'))
const Academy = lazy(() => import('./academy/Academy'))
const Simulation = lazy(() => import('./simulation/SimulationPage'))
const Practice = lazy(() => import('./Home'))
const Handbook = lazy(() => import('./Handbook'))
const Batch = lazy(() => import('./components/detection/Batch'))
const tools = [
  ['/scanner', 'URL', Link2],
  ['/email', 'Email', Mail],
  ['/sms', 'SMS', MessageSquare],
  ['/qr', 'QR code', QrCode],
  ['/batch', 'Batch', Layers3],
]
const navigation = [
  ['/scanner', 'Scanner'],
  ['/academy', 'Academy'],
  ['/simulation', 'Simulation'],
  ['/dashboard', 'Dashboard'],
  ['/history', 'History'],
]
const prompts = {
  url: ['Check a suspicious link', 'Scan links, emails and messages for signs of phishing.'],
  email: ['Check an email', 'Include the sender and subject to check for impersonation.'],
  sms: ['Check a text message', 'Look for suspicious requests and links in a message.'],
  qr: ['Check a QR code', 'Upload a QR image to check its link without opening it.'],
  batch: ['Check multiple links', 'Compare up to 25 links locally. Batch results are never saved.'],
}
const themeKey = 'phishingshield.theme.v2'
const themeOrDefault = (value) => (['dark', 'system'].includes(value) ? value : 'light')
const system = window.matchMedia('(prefers-color-scheme: dark)')
function Layout() {
  const auth = useAccount()
  const owner = auth.account?.user ? auth.account.storageId : null
  // Preserve scanner drafts through initial session discovery. Reset on later account changes.
  const [initial, setInitial] = useState(undefined)
  if (auth.account && initial === undefined) setInitial(owner)
  const key = initial === undefined || owner === initial ? 'initial' : owner || 'guest'
  return <Workspace key={key} auth={auth} owner={owner} />
}
function Workspace({ auth, owner }) {
  const [language, updateLanguage] = useState(getLanguage)
  function choose(code) {
    save(languageKey, code)
    updateLanguage(setLanguage(code))
  }
  const user = auth.account?.user
  const [labStats, setLabStats] = useState({ attempts: 0, correct: 0 })
  const [open, setOpen] = useState(false)
  const languageControl = <Language {...{ language, choose }} />
  const { pathname: pathName } = useLocation()
  const pathname = pathName.toLowerCase().replace(/\/+$/, '') || '/'
  useEffect(()=>{
    if(!open)return
    const trigger=document.querySelector('header .menu')
    const closeOutside=(e)=>{if(!e.target.closest('header'))setOpen(false)}
    const escape=(e)=>{if(e.key==='Escape'){setOpen(false);trigger?.focus()}}
    const desktop=window.matchMedia('(min-width:1151px)')
    const close=()=>setOpen(false)
    document.addEventListener('pointerdown',closeOutside)
    document.addEventListener('focusin',closeOutside)
    document.addEventListener('keydown',escape)
    desktop.addEventListener('change',close)
    window.addEventListener('popstate',close)
    return ()=>{
      document.removeEventListener('pointerdown',closeOutside)
      document.removeEventListener('focusin',closeOutside)
      document.removeEventListener('keydown',escape)
      desktop.removeEventListener('change',close)
      window.removeEventListener('popstate',close)
    }
  },[open])
  const [isPrivate, setPrivate] = useState(privateDefault)
  const [appearance, setAppearance] = useState(() => {
    try {
      return themeOrDefault(localStorage.getItem(themeKey))
    } catch {
      return 'light'
    }
  })
  const [darkSystem, setDarkSystem] = useState(system.matches)
  const light = appearance === 'system' ? !darkSystem : appearance === 'light'
  useEffect(() => {
    const change = (e) => setDarkSystem(e.matches)
    system.addEventListener('change', change)
    return () => system.removeEventListener('change', change)
  }, [])
  const [failedKeys, setFailedKeys] = useState([])
  const generation = useRef(0)
  const [epoch, setEpoch] = useState(0)
  function invalidateAttempts() {
    generation.current++
    setEpoch(generation.current)
  }

  const [rows, setRows] = useState(() => loadProgress(owner))
  const [progressOwner, setProgressOwner] = useState(owner)
  if (progressOwner !== owner) {
    setProgressOwner(owner)
    setRows(loadProgress(owner))
  }
  const [revision, refresh] = useState(0)
  useEffect(() => {
    function sync(e) {
      if (!e.key || e.key === languageKey) updateLanguage(setLanguage(e.newValue))
      if (!e.key || e.key === progressKey(owner)) {
        if (!e.newValue || e.newValue === '[]') invalidateAttempts()
        setRows(loadProgress(owner))
      }
      if (!e.key || e.key === 'phishingshield.private') setPrivate(privateDefault())
      if (!e.key || e.key === themeKey) setAppearance(themeOrDefault(e.newValue))
      if (!e.key || [historyKey(owner),hiddenKey(owner),totalsKey(owner)].includes(e.key)) refresh((n) => n + 1)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [owner])
  function save(key, value) {
    try {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
      setFailedKeys(keys => keys.filter(k => k !== key))
      return true
    } catch {
      setFailedKeys(keys => keys.includes(key) ? keys : [...keys, key])
      return false
    }
  }
  async function update(transform) {
    if (!owner) return 'guest'
    const key = progressKey(owner)
    try {
      return await withAccountLock(owner, () => {
        if (epoch !== generation.current) return 'conflict'
        const current = loadProgress(owner, true)
        const next = transform(current)
        if (!next) {
          setRows(current)
          return 'conflict'
        }
        if (!save(key, JSON.stringify(next))) return 'failed'
        setRows(next)
        return 'saved'
      })
    } catch {
      setFailedKeys(keys => keys.includes(key) ? keys : [...keys, key])
      return 'failed'
    }
  }
  async function resetProgress() {
    invalidateAttempts()
    return withAccountLock(owner, () => {
      const key = progressKey(owner)
      // Notify other tabs even when a reset starts with no saved answers.
      if (localStorage.getItem(key) === null) localStorage.setItem(key, '[]')
      if (!save(key, null)) throw Error()
      setRows([])
      localStorage.removeItem(hiddenKey(owner))
    })
  }
  async function recordQuiz(quiz, answers, expected) {
    let revision
    const status = await update(current => {
      if (quizRevision(current, quiz.id) !== expected) return null
      const previous = current.find(r => r.kind === 'quizzes' && r.id === quiz.id)
      const next = saveAnswer(current, quiz, answers, Math.max(Date.now(), (previous?.time || 0) + 1))
      revision = quizRevision(next, quiz.id)
      return next
    })
    return { status, revision }
  }
  async function record(kind, id, score = 0, max = 0) {
    const status = await update(current => [{ kind, id, score, max, time: Date.now() }, ...current])
    return { status }
  }
  function changePrivacy() {
    save('phishingshield.private', String(!isPrivate))
    setPrivate(!isPrivate)
  }
  function selectTheme(value) {
    save(themeKey, value)
    setAppearance(value)
  }
  function theme() {
    selectTheme(light ? 'dark' : 'light')
  }
  const home = pathname === '/'
  const scanner = home || tools.some(([path]) => path === pathname) || pathname === '/detection'
  const guide = pathname === '/notes' || pathname === '/guide'
  const academy = pathname.startsWith('/academy') || pathname === '/practice'
  const simulation = pathname === '/simulation'
  const showScanTools = !academy && !simulation
  const type = pathname === '/email' ? 'email' : pathname === '/sms' ? 'sms' : 'url'
  const [heading, subheading] =
    prompts[pathname === '/qr' ? 'qr' : pathname === '/batch' ? 'batch' : type]
  const title =
    pathname === '/login'
      ? user
        ? 'Account'
        : 'Sign in'
      : guide ? 'Field guide'
      : scanner
        ? 'Phishing scanner'
        : academy
          ? 'Academy'
          : pathname === '/settings'
            ? 'Settings'
            : navigation.find(([path]) => path === pathname)?.[1] || 'Page not found'
  useEffect(() => {
    document.title = 'PhishingShield · ' + tr(title)
    document.documentElement.lang = language
    window.scrollTo(0, 0)
  }, [pathname, title, language])
  const privacyControl = (
    <button
      className="privacy"
      role="switch"
      aria-checked={isPrivate}
      aria-label={tr('Private mode')}
      onClick={changePrivacy}
      title={tr('Private mode disables live checks and scan history')}
    >
      <LockKeyhole />
      <span>{tr('Private mode')}</span>
      <i />
    </button>
  )
  const notes = <Handbook />
  return (
    <div className={'site ' + (light ? 'light' : 'dark')}>
      <a className="skip" href="#main">
        {tr('Skip to content')}
      </a>
      <header>
        <div className="wide bar">
          <Link to="/" onClick={() => setOpen(false)} className="brand">
            <img src="/phishingshield.svg" alt="" width="31" />
            <span>{tr('PhishingShield')}</span>
          </Link>
          <nav className={open ? 'shown' : ''} aria-label={tr('Main')} id="navigation">
            {navigation.map(([to, text]) => (
              <Fragment key={to}>
              {to === '/dashboard' && <span className="navGroup">{tr('Your activity')}</span>}
              <NavLink
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  isActive || (to === '/scanner' && (scanner || guide)) || (to === '/academy' && academy)
                    ? 'current'
                    : ''
                }
              >
                {tr(text)}
              </NavLink>
              </Fragment>
            ))}
            <span className="navGroup">{tr('Preferences')}</span>
            {showScanTools && (
              <Link className="mobileSettings" to="/notes" onClick={() => setOpen(false)}>
                {tr('Field guide')}
              </Link>
            )}
            <Link className="mobileSettings" to="/settings" onClick={() => setOpen(false)}>
              {tr('Settings')}
            </Link>
            <div className="mobileLanguage">{languageControl}</div>
          </nav>
          <div className="controls">
            <Commands
              tools={tools}
              theme={theme}
              closeMenu={() => setOpen(false)}
            />
            <button
              className="icon-button"
              aria-label={tr(light ? 'Use dark theme' : 'Use light theme')}
              onClick={theme}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <Link className="icon-button gear" aria-label={tr('Settings')} to="/settings">
              <Settings />
            </Link>
            <div className="headerAuth">
              {languageControl}
              <AccountLink user={user} close={() => setOpen(false)} />
            </div>
            <button
              className="menu icon-button"
              aria-expanded={open}
              aria-controls="navigation"
              aria-label={tr('Menu')}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main
        tabIndex={-1}
        id="main"
        onClick={() => setOpen(false)}
        className={'wrap ' + (home ? 'workspace landing' : scanner ? 'workspace' : 'inner')}
      >
        {academy && auth.account?.offline && <p role="status">{tr('Offline or signed out. Progress will not be saved.')}</p>}
        {academy && auth.account && !auth.account.offline && !owner && <p role="status">{tr('Guest practice · Sign in to save your progress.')}</p>}
        {user && auth.refreshFailed && <p role="status">{tr('Session refresh failed. Reconnect to verify your account.')}</p>}
        {failedKeys.length > 0 && <p role="alert">{tr('Storage unavailable. Changes may only last in this tab.')}</p>}
        {scanner && (
          <div className="prompt">
            <img className="scanMark" alt="" src="/phishingshield.svg" width="72" height="78" />
            <h1>{tr(heading)}</h1>
            <p>{tr(subheading)}</p>
          </div>
        )}
        {scanner && privacyControl}
        {scanner && (
          <nav className="tabs" aria-label={tr('Scan type')}>
            {tools.map(([to, label, Icon]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  isActive || (to === '/scanner' && (home || pathname === '/detection')) ? 'active' : ''
                }
              >
                <Icon />
                {tr(label)}
              </NavLink>
            ))}
          </nav>
        )}
        <Suspense fallback={<p className="skeleton" role="status">{tr('Loading…')}</p>}>
          <Routes>
            <Route path="/login" element={<Account {...auth} {...{ language, choose }} />} />
            {['/', '/scanner', '/detection', '/email', '/sms', '/qr'].map((path) => (
              <Route
                key={path}
                path={path}
                element={
                  <DetectionCenter owner={owner} key={path} type={type} qr={path === '/qr'} isPrivate={isPrivate} />
                }
              />
            ))}
            <Route path="/notes" element={notes} />
            <Route path="/guide" element={notes} />
            <Route path="/batch" element={<Batch />} />
            <Route path="/simulation" element={auth.account ? <Simulation owner={owner} stats={labStats} setStats={setLabStats} /> : <p role="status">{tr('Loading…')}</p>} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/academy" element={<Navigate replace to="/academy/lessons" />} />
            <Route
              path="/academy/:kind/:id?"
              element={
                auth.account || !/^\/academy\/(quizzes|scenarios)\//.test(pathname) ? (
                  <Academy key={pathname} {...{ rows, record, recordQuiz, epoch }} />
                ) : (
                  <p role="status">{tr('Loading…')}</p>
                )
              }
            />
            <Route
              path="/dashboard"
              element={<Dashboard owner={owner} labStats={labStats} user={user} rows={rows} />}
            />
            <Route path="/history" element={<History owner={owner} key={revision} rows={rows} />} />
            <Route
              path="/settings"
              element={
                <Preferences owner={owner} cloudProgress={auth.account?.cloudProgress}
                  languageControl={<Language {...{ language, choose }} />}
                  {...{ appearance, selectTheme, update, resetProgress, epoch, rows }}
                />
              }
            />
            <Route
              path="*"
              element={
                <article>
                  <h1>{tr('Page not found')}</h1>
                  <p>{tr('Check the address or return to the scanner.')}</p>
                  <Link to="/">{tr('Return to scanner')}</Link>
                </article>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <footer className="wrap">
        {showScanTools ? (
          <span>
            <ShieldAlert size={18} aria-hidden="true" />{' '}
            {tr('Checks can miss threats. Verify the source independently.')}
          </span>
        ) : (
          <span>{tr('PhishingShield')} · {tr(academy ? 'Academy' : 'Simulation lab')}</span>
        )}
        <div className="footerTools">
          {home && <a href="/privacy">{tr('Privacy Policy')}</a>}
          {!scanner && !guide && !simulation && (
            <Link to="/practice">
              <FlaskConical size={16} aria-hidden="true" />
              {tr('Practice lab')}
            </Link>
          )}
          {showScanTools && (
            <Link to="/notes">
              <BookOpen size={16} aria-hidden="true" />
              {tr('Field guide')}
            </Link>
          )}

          <button
            onClick={() => document.querySelector('#commands')?.dispatchEvent(new Event('open-menu'))}
          >
            <Keyboard size={17} />
            {tr('Shortcuts')}
          </button>
        </div>
      </footer>
    </div>
  )
}
export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}
