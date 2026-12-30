import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Eye, EyeOff, Mail, ArrowRight, Pencil, CalendarDays, Clock3,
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
  invalidRegistration: 'Enter a valid username, email and a password of 15 to 128 characters.',
  usernameUnavailable: 'Username sign-in is unavailable. Try your email address.',
  registrationUnavailable: 'Registration is temporarily unavailable. Please try again later.',
  invalidProfile: 'Enter a name and a short introduction without control characters.',
  signedOut: 'Your session ended. Sign in again.',
  invalid: 'Use a valid username and a password of 15 to 128 characters.',
  credentials: 'Incorrect username, email or password.',
  taken: 'That username or email is taken. Already registered? Use your original sign-in method.',
  usePassword: 'An account already uses this email. Sign in with your password or reset it.',
  invalidEmail: 'Enter a valid email address.',
  invalidCode: 'This code is incorrect or expired. Try again or request a new code.',
  invalidPassword: 'Use 15–128 characters for your new password.',
  mailUnavailable: 'Password recovery by email is unavailable on this server.',
  resetRejected: 'Verify your account again and choose a different password.',
  mismatch: 'The passwords do not match.',
  outdated: 'The account server needs an update. Restart the API and refresh this page.',
  expiredVerification: 'Verification expired. Choose Forgot password and verify with Google again.',
  googleMailbox: 'Use a Gmail or Google Workspace address to verify with Google.',
  noPassword: 'No password account is linked to that email. If you joined with Google, use Continue with Google.',
  busy: 'Too many attempts. Wait a minute and try again.',
  forbidden: 'Open the site at its configured address and try again.',
  unavailable: 'Sign-in server unavailable.',
}
const titles = {
  login: 'Sign in', register: 'Create account', forgot: 'Forgot password?',
  reset: 'Reset password',
}

function SignIn({ account, submit, initialError }) {
  const navigate = useNavigate()
  const googleReset = new URLSearchParams(useLocation().search).get('reset') === 'google'
  const verified = googleReset && (account.recoveryEmail || account.googleResetPending)
  const [byEmail, setByEmail] = useState(false)
  const [mode, setMode] = useState(verified ? 'reset' : 'login')
  const [verify, setVerify] = useState(false)
  const [visible, show] = useState(false)
  const [busy, setBusy] = useState(false)
  const [email, setEmail] = useState(googleReset ? account.recoveryEmail || '' : '')
  const [failure, fail] = useState(googleReset && !verified ? 'expiredVerification' : initialError)
  const [notice, notify] = useState('')
  const heading = useRef(null)
  const register = mode === 'register'
  const login = mode === 'login'
  const forgot = mode === 'forgot'
  const reset = mode === 'reset'
  const recovery = reset || forgot
  const [proof, setProof] = useState(Boolean(verified))
  const googleProof = reset && proof
  const recoveryLink = forgot && account.googleRecovery && !byEmail
  const showForm = !forgot || (!recoveryLink && account.emailRecovery)
  const hostedProof = googleProof && account.emailAuth
  const label = verify ? 'Verify email' : forgot ? 'Send reset code' : titles[mode]

  function change(next, message = '') {
    if (googleReset || initialError) navigate('/login', { replace: true })
    setMode(next)
    if (next === 'forgot') setByEmail(reset && !googleProof)
    setProof(false)
    setVerify(false)
    notify(message)
    fail('')
    show(false)
    heading.current?.focus()
  }

  async function send(event) {
    event.preventDefault()
    if (busy) return
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (register && !account.emailRegistration) return fail('outdated')
    if (googleProof) values.google = true
    if (reset && values.password !== values.repeat) return fail('mismatch')
    delete values.repeat
    if (register || forgot) setEmail(values.email.trim())
    setBusy(true)
    fail('')
    notify('')
    const problem = await submit(mode, values)
    setBusy(false)
    if (problem === 'verifyEmail') {
      show(false)
      setVerify({ username: values.username })
      notify('Enter the code we emailed you to finish creating your account.')
      heading.current?.focus()
    } else if (problem === 'confirmEmail') change('login', failures.confirmEmail)
    else if (problem && hostedProof && problem !== 'invalidPassword') {
      change('login')
      fail(problem)
    } else if (problem) fail(problem)
    else if (forgot) change('reset', 'If a password account matches this email, a code will arrive shortly.')
    else if (reset) change('login', 'Password updated. Sign in with your new password.')
  }

  return (
    <>
      <div className="accessHeading">
        {recovery || verify
          ? <span>{forgot || verify ? <Mail aria-hidden="true" /> : <KeyRound aria-hidden="true" />}</span>
          : <img src="/phishingshield.svg" alt="" width="44" />}
        <h1 tabIndex={-1} ref={heading}>{tr(verify ? 'Verify email' : titles[mode])}</h1>
        {forgot && <p>{tr(recoveryLink
          ? 'Verify your Gmail address with Google to choose a new password.'
          : showForm ? 'Enter the email you used to create your account.' : failures.mailUnavailable)}</p>}
        {hostedProof && <p>{tr('Choose a new password for the account you selected with Google.')}</p>}
        {!recovery && !verify && <p>{tr(login
          ? 'Access your scan history and Academy progress.'
          : 'Save your scans and track your Academy progress.')}</p>}
      </div>
      {account.configured && !recovery && !verify && (
        <>
          <a className="google" href="/api/auth/google"><Google />{tr('Continue with Google')}</a>
          <div className="divider">{tr('or')}</div>
        </>
      )}
      {recoveryLink && <a className="google" href="/api/auth/google/recover">
        <Google />{tr('Verify with Google')}
      </a>}
      {recoveryLink && account.emailAuth && <p>{tr('Use your existing account. Choosing a new Google account can create a profile.')}</p>}
      {forgot && account.googleRecovery && account.emailRecovery && (
        <button type="button" disabled={busy} onClick={() => { fail(''); setByEmail(!byEmail) }}>
          {tr(byEmail ? 'Verify with Google' : 'Use an email code instead')}
        </button>
      )}
      {showForm && <form key={mode} className="credentials" onSubmit={send} method="post">
        {notice && <p className="formNotice" role="status">{tr(notice)}</p>}
        {!recovery && !verify && (
          <div className="accessField">
            <label htmlFor="username">{tr(register ? 'Username' : 'Username or email')}</label>
            <input id="username" name="username" autoComplete="username" required type="text"
              maxLength={register ? 32 : 254} minLength={3}
              pattern={register ? '[a-zA-Z0-9_]{3,32}' : undefined}
              aria-describedby={register ? 'username-help' : undefined}
              autoCapitalize="none" spellCheck={false} />
            {register && <small id="username-help">{tr('3–32 letters, numbers or underscores')}</small>}
          </div>
        )}
        {verify && <input type="hidden" name="username" value={verify.username} />}
        {!login && !hostedProof && (
          <div className="accessField">
            <label htmlFor="email">{tr('Email')}</label>
            <input id="email" name="email" type="email" placeholder="name@gmail.com"
              autoComplete={reset ? 'username' : 'email'} autoCapitalize="none"
              spellCheck={false} maxLength={254} required readOnly={busy || reset || !!verify}
              value={email} onChange={e => setEmail(e.target.value)} />
          </div>
        )}
        {((reset && !googleProof) || verify) && (
          <div className="accessField">
            <label htmlFor="code">{tr('Verification code')}</label>
            <input id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
              required pattern="[0-9]{6,10}" maxLength={10} />
          </div>
        )}
        {!forgot && (
          <div className="accessField" hidden={!!verify}>
            <div className="passwordRow">
              <label htmlFor="password">{tr(reset ? 'New password' : 'Password')}</label>
              {login && <button type="button" disabled={busy} onClick={() => change('forgot')}>
                {tr('Forgot password?')}
              </button>}
            </div>
            <div className="secretField">
              <input id="password" name="password" type={visible ? 'text' : 'password'}
                autoComplete={login ? 'current-password' : 'new-password'}
                aria-describedby={!login ? 'password-help' : undefined}
                required readOnly={busy} minLength={15} maxLength={128} />
              <button type="button" className="icon-button" onClick={() => show(!visible)}
                aria-label={tr(visible ? 'Hide password' : 'Show password')}>
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {!login && <small id="password-help">{tr('Use 15–128 characters. Choose a unique passphrase.')}</small>}
          </div>
        )}
        {reset && <div className="accessField">
          <label htmlFor="repeat">{tr('Confirm new password')}</label>
          <input id="repeat" name="repeat" type={visible ? 'text' : 'password'}
            autoComplete="new-password" required minLength={15} maxLength={128} />
        </div>}
        {failure && <p className="formNotice" role="alert">{tr(Object.hasOwn(failures, failure)
          ? failures[failure] : 'Sign-in failed or was cancelled. Try again.')}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {tr(busy ? 'Please wait…' : label)}<ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>}
      <div className="accessLinks">
        {verify && <button disabled={busy} onClick={() => change('register')}>{tr('Request a new code')}</button>}
        {reset && !googleProof && <button disabled={busy} onClick={() => change('forgot')}>{tr('Request a new code')}</button>}
        <button disabled={busy} onClick={() => change(login ? 'register' : 'login')}>
          {tr(login ? 'New here? Create an account' : register && !verify ? 'Already registered? Sign in' : 'Back to sign in')}
        </button>
      </div>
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
  const passwordMethod = user.username && user.email ? 'Password'
    : user.provider === 'email' ? 'Email and password' : 'Username and password'
  const facts = [
    [google ? Google : KeyRound, 'Sign-in method', google ? 'Google' : tr(passwordMethod)],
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
              {user.username && user.username !== user.name && <p dir="ltr">@{user.username}</p>}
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
    <section className="authCard accessCard">
      {!account || account.offline ? (
        <>
          <h1>{tr('Sign in')}</h1>
          {!account ? <p role="status">{tr('Loading…')}</p> : <OfflineSignIn load={load} />}
        </>
      ) : <SignIn account={account} submit={submit} initialError={failed} />}
      <Link className="inline" to="/">{tr('Continue as guest')} <ArrowRight size={16} /></Link>
      <div className="profileFooter">
        <a href="/privacy"><ShieldCheck size={16} aria-hidden="true" />{tr('Privacy Policy')}</a>
        <Language {...{ language, choose }} />
      </div>
    </section>
  )
}
