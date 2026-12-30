import { accountInput, normalizeEmail, validUsername, validNewPassword } from '../server/accountInput.js'
import { mergeAtomic, progressStore, syncMetadata } from '../server/academySync.js'
import { snapshot } from '../src/academy/sync.js'
import { createHash } from 'node:crypto'
import { googleRecovery, recoveryCookies } from '../server/cloudRecovery.js'

const clean = (value, max) => typeof value === 'string' && value.length <= max &&
  !/\p{Cc}/u.test(value) ? value.trim() : ''

// Never use the request's cookies or a browser-facing client for this lookup.
async function privateLookup(url, rpc, body) {
  const secret = process.env.SUPABASE_SECRET_KEY
  if (!secret?.startsWith('sb_secret_')) throw Error('Username service unavailable')
  const response = await fetch(url + '/rest/v1/rpc/' + rpc, {
    method: 'POST',
    headers: { apikey: secret, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
    cache: 'no-store',
  })
  if (!response.ok) throw Error('Username service unavailable')
  return response.json()
}

async function emailStatus(url, address) {
  const status = await privateLookup(url, 'account_email_status', { address })
  if (!['password', 'taken', 'available'].includes(status)) throw Error('Invalid email status')
  return status
}

async function resolveUsername(url, username) {
  const email = await privateLookup(url, 'resolve_login_username', { login_name: username.toLowerCase() })
  if (email !== null && typeof email !== 'string') throw Error('Unexpected username response')
  return email
}

async function readBody(req) {
  if (req.body !== undefined) return req.body
  let body = ''
  for await (const chunk of req) {
    body += chunk
    if (body.length > 4096) throw Error()
  }
  return JSON.parse(body)
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  function send(status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(data))
  }
  const fail = (status, error) => send(status, { error })
  function redirect(location) {
    res.writeHead(303, { Location: location })
    res.end()
  }
  try {
    const { APP_ORIGIN: origin, SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env
    if (!origin || new URL(origin).origin !== origin || !origin.startsWith('https://') ||
        !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || !key?.startsWith('sb_publishable_'))
      return fail(503, 'unavailable')
    const { pathname, searchParams } = new URL(req.url, origin)
    const action = pathname.startsWith('/api/auth/') ? pathname.slice(10) :
      req.query?.action ?? searchParams.get('action')
    const google = process.env.SUPABASE_GOOGLE_ENABLED === 'true'
    const callback = origin + '/api/auth/google/callback'
    const oauth = ['google', 'google/callback', 'google/recover'].includes(action)
    const post = ['login', 'register', 'profile', 'logout', 'progress', 'forgot', 'reset'].includes(action)
    if (!post && !oauth && action !== 'session') return fail(404, 'unknown')
    if (req.method !== (post ? 'POST' : 'GET')) return fail(405, 'invalid')
    if (!oauth && ((post || req.headers.origin) && req.headers.origin !== origin ||
        ['same-site','cross-site'].includes(req.headers['sec-fetch-site'])))
      return fail(403, 'forbidden')
    if (post && (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '') ||
        Number(req.headers['content-length']) > 4096)) return fail(400, 'invalid')

    const guest = {
      emailAuth: true, emailRegistration: true, configured: google, user: null,
      emailRecovery: Boolean(process.env.SUPABASE_SECRET_KEY?.startsWith('sb_secret_')),
      googleRecovery: google,
    }
    // Skip SDK initialization for visitors without a session cookie (including chunked cookies).
    if (action === 'session' && !/(?:^|;\s*)__Host-ps-cloud(?:-recovery|\.\d+)?=/.test(req.headers.cookie || ''))
      return send(200, guest)
    const { createServerClient, parseCookieHeader, serializeCookieHeader } = await import('@supabase/ssr')
    const jar = new Map(parseCookieHeader(req.headers.cookie || '').map(c => [c.name, c.value]))
    const changes = new Map()
    function write(name, value, options) {
      if (value) jar.set(name, value)
      else jar.delete(name)
      changes.set(name, serializeCookieHeader(name, value, options))
      res.setHeader('Set-Cookie', [...changes.values()])
    }
    const flow = recoveryCookies(jar, write)
    if (action === 'google/recover') {
      if (!google) return fail(404, 'unknown')
      if (req.headers['sec-fetch-site'] === 'cross-site') return fail(403, 'forbidden')
      flow.clear()
      return await googleRecovery({ url, key, callback, flow, redirect })
    }
    if (action === 'google/callback' && flow.started) {
      const code = searchParams.get('code') || req.query?.code
      if (!google || typeof code !== 'string' || !code || code.length > 1024) {
        flow.clear()
        return redirect('/login?error=cancelled')
      }
      flow.saveCode(code)
      return redirect('/login?reset=google')
    }
    if (action === 'session' && google && flow.pending) guest.googleResetPending = true
    if (['google', 'login', 'register', 'logout', 'forgot'].includes(action)) flow.clear()
    if (action === 'forgot' || action === 'reset') {
      const body = await readBody(req)
      if (action === 'reset' && body?.google === true) {
        if (!validNewPassword(body.password)) return fail(400, 'invalidPassword')
        if (!google || !flow.pending) return fail(400, 'expiredVerification')
        flow.clear()
        return await googleRecovery({ url, key, flow, password: body.password, send, fail })
      }
      if (!guest.emailRecovery) return fail(503, 'mailUnavailable')
      const email = normalizeEmail(body?.email)
      if (!email) return fail(400, 'invalidEmail')
      // Never store a recovery session in the browser or reuse a sign-in cookie.
      const { createClient } = await import('@supabase/supabase-js')
      const { auth } = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
      if (action === 'forgot') {
        if (await emailStatus(url, email) === 'password') {
          const { error } = await auth.resetPasswordForEmail(email)
          if (error?.status === 429) return fail(429, 'busy')
          if (error) return fail(503, 'mailUnavailable')
        }
        return send(200, { sent: true })
      }
      if (!validNewPassword(body.password)) return fail(400, 'invalidPassword')
      if (typeof body.code !== 'string' || !/^\d{6,10}$/.test(body.code)) return fail(400, 'invalidCode')
      const { data, error } = await auth.verifyOtp({ type: 'recovery', email, token: body.code })
      if (error?.status === 429) return fail(429, 'busy')
      if (error || !data.session) return fail(400, 'invalidCode')
      let changed = false
      try {
        if (data.user?.email?.toLowerCase() !== email || await emailStatus(url, email) !== 'password')
          return fail(400, 'invalidCode')
        const result = await auth.updateUser({ password: body.password })
        if (result.error) return fail(400, 'resetRejected')
        changed = true
      } finally {
        await auth.signOut({ scope: changed ? 'global' : 'local' })
      }
      return send(200, { reset: true })
    }
    const client = createServerClient(url, key, {
      cookieOptions: { name: '__Host-ps-cloud', path: '/', sameSite: 'lax', secure: true, httpOnly: true },
      cookies: {
        encode: 'tokens-only',
        getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
        setAll(items) {
          for (const { name, value, options } of items) write(name, value, options)
        },
      },
    })
    const { auth } = client
    function account(user) {
      const meta = user.user_metadata || {}
      const username = validUsername(meta.login_username) ? meta.login_username : undefined
      const name = clean(meta.display_name, 60) || username || clean(meta.full_name, 60) ||
        user.email?.split('@')[0].slice(0, 60) || 'Member'
      send(200, {
        ...guest, cloudProgress: true, storageId: createHash('sha256').update(url + ':' + user.id).digest('hex'),
        user: { name, username, email: user.email, bio: clean(meta.bio, 160),
          provider: user.app_metadata?.provider, createdAt: user.created_at, lastLogin: user.last_sign_in_at },
      })
    }
    if (action === 'google') {
      if (!google) return fail(404, 'unknown')
      const { data, error } = await auth.signInWithOAuth({
        provider: 'google', options: { redirectTo: callback, skipBrowserRedirect: true },
      })
      return redirect(error ? '/login?error=unavailable' : data.url)
    }
    if (action === 'google/callback') {
      const code = searchParams.get('code') || req.query?.code
      if (typeof code !== 'string' || !code) return redirect('/login?error=cancelled')
      const { error } = await auth.exchangeCodeForSession(code)
      return redirect(error ? '/login?error=cancelled' : '/login')
    }
    if (action === 'logout') {
      const { error } = await auth.signOut({ scope: 'local' })
      return error ? fail(503, 'unavailable') : send(200, guest)
    }
    if (action === 'session' || action === 'profile' || action === 'progress') {
      const { data, error } = await auth.getUser()
      if (error && (error.status >= 500 || error.name === 'AuthRetryableFetchError'))
        return fail(503, 'unavailable')
      if (!data.user) return post ? fail(401, 'signedOut') : send(200, guest)
      if (!post) return account(data.user)
      if (action === 'progress') {
        const {owner,clear,rows} = await readBody(req)
        const expected = createHash('sha256').update(url + ':' + data.user.id).digest('hex')
        if (owner !== expected) return fail(403,'forbidden')
        if (!Array.isArray(rows) || rows.length > 32 || typeof clear !== 'boolean' ||
            snapshot(rows).length !== rows.length) return fail(400,'invalid')
        const atomic = process.env.SUPABASE_ATOMIC_PROGRESS === 'true'
        const merged = atomic
          ? await mergeAtomic(progressStore(client, data.user.id), rows, clear)
          : await syncMetadata(auth, data.user.id, rows, clear)
        if (atomic && data.user.user_metadata?.academy_v1 != null) {
          const cleanup = await auth.updateUser({ data: { academy_v1: null } })
          if (cleanup.error) return fail(503, 'unavailable')
        }
        return send(200,{owner,rows:merged})
      }
      const { displayName, bio } = await readBody(req)
      const display_name = clean(displayName, 60)
      if (!display_name || typeof bio !== 'string' || bio.length > 160 || /\p{Cc}/u.test(bio))
        return fail(400, 'invalidProfile')
      const result = await auth.updateUser({ data: { display_name, bio: bio.trim() } })
      return result.error ? fail(503, 'unavailable') : account(result.data.user)
    }
    const register = action === 'register'
    const input = accountInput(action, await readBody(req))
    if (!input) return fail(400, register ? 'invalidRegistration' : 'credentials')
    const { username, password } = input
    let email = input.email
    if (username) {
      // Check availability before creating an account. The DB constraint handles races.
      let matched
      try {
        if (register && await emailStatus(url, email) !== 'available') return fail(409, 'taken')
        matched = await resolveUsername(url, username)
      }
      catch { return fail(503, register ? 'registrationUnavailable' : 'usernameUnavailable') }
      if (register && matched) return fail(409, 'taken')
      if (!register) {
        if (!matched) return fail(400, 'credentials')
        email = matched
      }
    }
    const { data, error } = register
      ? await auth.signUp({ email, password, options: { emailRedirectTo: callback, data: { login_username: username } } })
      : await auth.signInWithPassword({ email, password })
    if (error?.status === 429) return fail(429, 'busy')
    if (error?.status >= 500 || error?.name === 'AuthRetryableFetchError') return fail(503, 'unavailable')
    if (register && (['user_already_exists', 'email_exists'].includes(error?.code) ||
        data?.user?.identities?.length === 0)) return fail(409, 'taken')
    if (error?.code === 'email_not_confirmed' || (!error && !data.session))
      return fail(403, 'confirmEmail')
    if (error) return fail(400, register ? 'invalidRegistration' : 'credentials')
    return account(data.user)
  } catch {
    return fail(503, 'unavailable')
  }
}
