import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Eye, EyeOff, LockKeyhole, ArrowRight, Pencil, CalendarDays, Clock3,
  KeyRound, LogIn, LogOut, LayoutDashboard, Check, CircleCheck, ShieldCheck,
} from 'lucide-react'
import './profile.css'
import { Language } from './AccountControls'
import { tr } from './i18n'

function Google() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.09-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.04-3.72 1.04a6.6 6.6 0 0 1-6.16-4.55H2.16v2.84A11 11 0 0 0 12 23Z"
      />
      <path fill="#FBBC05" d="M5.84 14.07a6.6 6.6 0 0 1 0-4.14V7.09H2.16a11 11 0 0 0 0 9.82Z" />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1 11 11 0 0 0 2.16 7.09l3.68 2.84A6.6 6.6 0 0 1 12 5.38Z"
      />
    </svg>
  )
}

const failures = {
  confirmEmail: 'Check your email to confirm your account, then sign in.',
  invalidEmail: 'Use a valid email and a password of 15 to 128 characters.',
  emailCredentials: 'Incorrect email or password.',
  invalidProfile: 'Enter a name and a short introduction without control characters.',
  signedOut: 'Your session ended. Sign in again.',
  invalid: 'Use a valid username and a password of 15 to 128 characters.',
  credentials: 'Incorrect username or password.',
  taken: 'That username is taken. Try another one.',
  busy: 'Too many attempts. Wait a minute and try again.',
  forbidden: 'Open the site at its configured address and try again.',
  unavailable: 'Sign-in server unavailable.',
}
function LocalForm({ submit, email }) {
  const [register, setRegister] = useState(false)
  const [visible, show] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failure, fail] = useState('')
  async function send(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    setBusy(true)
    fail('')
    const problem = await submit(register ? 'register' : 'login', {
      username: fields.get('username').trim(),
      password: fields.get('password'),
    })
    setBusy(false)
    if (problem) fail(failures[problem] || failures.unavailable)
  }
  return (
    <>
      <form className="credentials" onSubmit={send} method="post">
        <label htmlFor="username">{tr(email ? 'Email' : 'Username')}</label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          required
          type={email ? 'email' : 'text'}
          maxLength={email ? 254 : 32}
          minLength={3}
          pattern={email ? undefined : '[a-zA-Z0-9_]{3,32}'}
          title={email ? undefined : tr('3–32 letters, numbers or underscores')}
          autoCapitalize="none"
          spellCheck={false}
        />
        {register && !email && <small>{tr('3–32 letters, numbers or underscores')}</small>}
        <label htmlFor="password">{tr('Password')}</label>
        <div className="secretField">
          <input
            id="password"
            name="password"
            type={visible ? 'text' : 'password'}
            autoComplete={register ? 'new-password' : 'current-password'}
            required
            minLength={15}
            maxLength={128}
          />
          <button
            type="button"
            className="icon-button"
            onClick={() => show(!visible)}
            aria-label={tr(visible ? 'Hide password' : 'Show password')}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {register && <small>{tr('Use 15–128 characters. Choose a unique passphrase.')}</small>}
        {failure && <p role="alert">{tr(failure)}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {tr(busy ? 'Please wait…' : register ? 'Create account' : 'Sign in')}
        </button>
      </form>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setRegister(!register)
          fail('')
          show(false)
        }}
      >
        {tr(register ? 'Already registered? Sign in' : 'New here? Create an account')}
      </button>
    </>
  )
}
function OfflineSignIn({ load }) {
  const [busy, setBusy] = useState(false)
  async function retry() {
    setBusy(true)
    try {
      await load()
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="setupHelp">
      <p role="status">{tr('Sign-in server unavailable.')}</p>
      <p>{tr('You can still scan links and explore the Academy as a guest.')}</p>
      <button className="secondary" onClick={retry} disabled={busy}>
        {tr(busy ? 'Please wait…' : 'Try again')}
      </button>
    </div>
  )
}

function GoogleAccess({ account, load }) {
  const [details, setDetails] = useState(false)
  const content = (
    <>
      <Google />
      {tr('Continue with Google')}
    </>
  )
  if (account?.configured)
    return (
      <a className="google" href="/api/auth/google">
        {content}
      </a>
    )
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  return (
    <>
      <button
        className="google"
        type="button"
        aria-expanded={details}
        onClick={() => {
          setDetails(!details)
          if (!details) void load()
        }}
      >
        {content}
      </button>
      {details && (
        <div className="setupHelp" role="status">
          <p>{tr('Google sign-in has not been configured yet.')}</p>
          {local && (
            <>
              <p>{tr('Create a Google web client with this redirect URI.')}</p>
              <code>{window.location.origin}/api/auth/google/callback</code>
              <p>{tr('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env and restart the API.')}</p>
              <a href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noreferrer">
                {tr('Open Google Cloud')} ↗
              </a>
            </>
          )}
        </div>
      )}
    </>
  )
}

function ProfileCover() {
  return (
    <div className="profileCover">
      <h1>{tr('My profile')}</h1>
      <svg viewBox="0 0 680 156" preserveAspectRatio="none" aria-hidden="true" fill="none">
        <path className="peakMist" d="M0 107 60 88 95 92 146 75 185 89 203 82 246 94 288 78 303 83 360 60 415 84 473 70 532 76 579 62 600 69 647 49 680 52V156H0Z"/>
        <path className="peakFar" d="M0 125 122 96 148 104 226 89 242 96 276 91 314 99 386 66 402 70 423 58 469 87 568 80 620 64 680 79V156H0Z"/>
        <path className="peakSnow" d="m345 85 41-19 16 4 21-12 32 20-31-13-9 7-9 1-8 6-12-9-6 5Z"/>
        <path className="peakBody" d="m304 138 93-42 43-28 16-3 43-39 25 14 14-2 41 34 14 2 61 43 26 8v31H304Z"/>
        <path className="peakLight" d="m344 121 53-25 43-28 16-3 43-39-17 34 4 8-35 26 9-15-39 30-8-3Z"/>
        <path className="peakShadow" d="m499 26 25 14 14-2-11 18 32 45-35-19-16-27-13-4-12 9Zm-4 49-18 33 35-17 36 25-29-40-8-4-15-17 6 18Z"/>
        <path className="peakSnow" d="m397 96 43-28 16-3 43-39 25 14 14-2 41 34-29-15-12-13-4 9-11-7-4 4-20-18-10 20-16 9-11 16 1-7-16 10-5-6Zm83-29 13-11-10 16-19 11Zm18-24 13 14-8-3 5 11-10-11Z"/>
        <path className="peakNear" d="M0 110 39 107 102 116 141 111 215 126 266 114 290 117 330 110 376 120 404 111 420 114 467 108 515 96 554 105 595 93 642 67 680 54V156H0Z"/>
        <path className="peakFront" d="m0 141 88-13 48 6 54-2 86 14 26-8 58 3 79-15 53-3 32-12 37 6 39-9 32-15 48-10v73H0Z"/>
        <path className="peakBirds" d="M304 44q7-1 11 5 3-8 12-9m8-13q5 0 8 4 2-5 8-6m-3 29q4 0 7 4 1-4 7-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    </div>
  )
}

function profileDate(value, language, withTime = false) {
  if (value == null || value === '') return '—'
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return '—'
  return date.toLocaleString(language, { dateStyle: 'medium', ...(withTime && { timeStyle: 'short' }) })
}

function AccountFacts({ user, language }) {
  const google = user.provider === 'google'
  const facts = [
    [google ? Google : KeyRound, 'Sign-in method', google ? 'Google' : tr(user.provider === 'email' ? 'Email and password' : 'Username and password')],
    [CalendarDays, 'Account created', profileDate(user.createdAt, language)],
    [Clock3, 'Last sign-in', profileDate(user.lastLogin, language, true)],
  ]
  if (user.loginCount != null) facts.push([LogIn, 'Total sign-ins', user.loginCount])
  return (
    <dl className="accountFacts">
      {facts.map(([Icon, label, value]) => (
        <div key={label}>
          <dt><Icon size={18} aria-hidden="true" />{tr(label)}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function initial(name, language) {
  const trimmed = name.trim()
  if (!trimmed) return '?'
  const first = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(language).segment(trimmed).containing(0).segment
    : Array.from(trimmed)[0]
  return first.toLocaleUpperCase(language)
}

function Profile({ user, submit, language, logout, error, choose }) {
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [problem, fail] = useState('')
  const [saved, confirmSaved] = useState(false)
  const editButton = useRef(null)

  function finishEdit() {
    setDraft(null)
    fail('')
    requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }))
  }
  async function save(e) {
    e.preventDefault()
    if (saving || !draft.displayName.trim()) return
    setSaving(true)
    const issue = await submit('profile', draft)
    setSaving(false)
    if (issue) return fail(issue)
    finishEdit()
    confirmSaved(true)
  }
  async function signOut() {
    setLeaving(true)
    try { await logout() }
    finally { setLeaving(false) }
  }

  return (
    <section className="authCard profileCard">
      <ProfileCover />
      <div className="profileBody">
        <div className="profileBar">
          <div className="avatar" aria-hidden="true">
            {initial(draft?.displayName.trim() || user.name, language)}
          </div>
          {!draft && (
            <button
              ref={editButton}
              className="secondary"
              disabled={leaving}
              onClick={() => {
                setDraft({ displayName: user.name, bio: user.bio || '' })
                confirmSaved(false)
              }}
            >
              <Pencil size={16} aria-hidden="true" />{tr('Edit profile')}
            </button>
          )}
        </div>
        {draft ? (
          <form className="credentials profileEditor" method="post" onSubmit={save}>
            <label htmlFor="displayName">{tr('Display name')}</label>
            <input
              autoFocus
              id="displayName"
              name="displayName"
              value={draft.displayName}
              onChange={e => setDraft({ ...draft, displayName: e.target.value })}
              maxLength={60}
              disabled={saving}
              required
              autoComplete="name"
            />
            <label htmlFor="bio">
              {tr('About me')} <small aria-hidden="true">{draft.bio.length} / 160</small>
            </label>
            <input
              id="bio"
              name="bio"
              maxLength={160}
              disabled={saving}
              value={draft.bio}
              onChange={e => setDraft({ ...draft, bio: e.target.value })}
              placeholder={tr('A short introduction (optional)')}
            />
            <small>{tr('Your sign-in details will stay the same.')}</small>
            {problem && <p role="alert">{tr(failures[problem] || failures.unavailable)}</p>}
            <div className="profileActions">
              <button className="primary" disabled={saving || !draft.displayName.trim()}>
                <Check size={17} aria-hidden="true" />{tr(saving ? 'Please wait…' : 'Save profile')}
              </button>
              <button className="secondary" type="button" disabled={saving} onClick={finishEdit}>
                {tr('Cancel')}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profileIdentity">
              <h2 dir="auto">{user.name}</h2>
              {user.email && <p dir="ltr">{user.email}</p>}
              {user.bio && <p className="profileBio" dir="auto">{user.bio}</p>}
              {saved && <p role="status"><CircleCheck size={16} aria-hidden="true" />{tr('Profile saved.')}</p>}
            </div>
            <AccountFacts user={user} language={language} />
            <div className="profileActions">
              <Link to="/dashboard" className="primary">
                <LayoutDashboard size={17} aria-hidden="true" />{tr('Dashboard')}
              </Link>
              <button className="profileLogout" onClick={signOut} disabled={leaving}>
                <LogOut size={17} aria-hidden="true" />{tr(leaving ? 'Please wait…' : 'Sign out')}
              </button>
            </div>
            {error && <p role="alert">{tr('Sign-out failed. Try again.')}</p>}
          </>
        )}
      </div>
      <div className="profileFooter">
        <a href="/privacy"><ShieldCheck size={16} aria-hidden="true" />{tr('Privacy Policy')}</a>
        <Language {...{ language, choose }} />
      </div>
    </section>
  )
}

export default function Account({ account, error, logout, language, choose, submit, load }) {
  const failed = new URLSearchParams(useLocation().search).get('error')
  const user = account?.user
  if (user) return <Profile {...{ user, submit, language, logout, error, choose }} />
  return (
    <section className="authCard">
      <img src="/phishingshield.svg" alt="" width="46" />
      <h1>{tr('Sign in')}</h1>
      {!account ? (
        <p role="status">{tr('Loading…')}</p>
      ) : account.offline ? (
        <OfflineSignIn load={load} />
      ) : (
        <>
          {(!account.emailAuth || account.configured) && <GoogleAccess {...{ account, load }} />}
          {failed && (
            <p role="alert">{tr(failures[failed] || 'Sign-in failed or was cancelled. Try again.')}</p>
          )}
          {(!account.emailAuth || account.configured) && <div className="divider">{tr('or')}</div>}
          <LocalForm submit={submit} email={account.emailAuth} />
        </>
      )}
      <Link className="inline" to="/">
        {tr('Continue as guest')} <ArrowRight size={16} />
      </Link>
      <div className="accountNote">
        <LockKeyhole size={17} />
        {tr('Sign in to save scans and Academy progress in this browser. Cloud accounts can also sync finished activities in Settings.')}
      </div>
      <a className="inline" href="/privacy">{tr('Privacy Policy')}</a>
      <Language {...{ language, choose }} />
    </section>
  )
}
