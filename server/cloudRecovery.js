// Supabase owns PKCE verification and consumes an authorization code once.
// Keep recovery separate from the sign-in session. Persist only the temporary
// PKCE state and callback code. The resulting session stays in server memory.
const flowCookie = '__Host-ps-cloud-recovery'
const codeCookie = '__Host-ps-cloud-recovery-code'

export function recoveryCookies(jar, write) {
  const flow = jar.get(flowCookie)
  const code = jar.get(codeCookie)
  function set(name, value, maxAge) {
    write(name, value, { path: '/', sameSite: 'lax', secure: true, httpOnly: true, maxAge })
  }
  return {
    started: Boolean(flow && !code),
    pending: Boolean(flow && code),
    code,
    saveFlow: value => set(flowCookie, value, 600),
    saveCode: value => set(codeCookie, value, 300),
    clear() {
      if (flow) set(flowCookie, '', 0)
      if (code) set(codeCookie, '', 0)
    },
    storage(start) {
      const state = new Map()
      // Never accept a session from a cookie as proof of a fresh Google login.
      if (!start) {
        try {
          for (const [name, value] of JSON.parse(flow))
            if (typeof name === 'string' && name.endsWith('-code-verifier') && typeof value === 'string')
              state.set(name, value)
        } catch {
          return null
        }
        if (!state.size) return null
      }
      return {
        getItem: name => state.get(name) ?? null,
        setItem: (name, value) => state.set(name, value),
        removeItem: name => state.delete(name),
        serialize: () => JSON.stringify([...state].filter(([name]) => name.endsWith('-code-verifier'))),
      }
    },
  }
}

export async function googleRecovery({ url, key, callback, flow, password, send, fail, redirect }) {
  const { createClient } = await import('@supabase/supabase-js')
  const start = password === undefined
  const storage = flow.storage(start)
  if (!storage) return fail(400, 'expiredVerification')
  const { auth } = createClient(url, key, {
    auth: {
      flowType: 'pkce', storage, storageKey: 'ps-reset',
      autoRefreshToken: false, detectSessionInUrl: false, persistSession: true,
    },
  })
  if (start) {
    const { data, error } = await auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: callback, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
    })
    if (error || !data.url) return redirect('/login?error=unavailable')
    flow.saveFlow(storage.serialize())
    return redirect(data.url)
  }

  // Defer exchange until submission. A reset URL or a browser flag alone
  // cannot authorize an update, and Supabase enforces expiry and one-time use.
  const { data, error } = await auth.exchangeCodeForSession(flow.code)
  if (error || !data.session) return fail(400, 'expiredVerification')
  let changed = false
  try {
    const user = data.user
    const identities = user?.identities ?? []
    const verified = identities.some(identity => identity.provider === 'google' &&
      identity.identity_data?.email_verified === true &&
      identity.identity_data.email?.toLowerCase() === user.email?.toLowerCase())
    if (!data.session.provider_token || !user?.email || !verified) return fail(400, 'expiredVerification')
    if (!identities.some(identity => identity.provider === 'email')) return fail(400, 'noPassword')
    const result = await auth.updateUser({ password })
    if (result.error) return fail(400, 'resetRejected')
    changed = true
  } finally {
    await auth.signOut({ scope: changed ? 'global' : 'local' })
  }
  return send(200, { reset: true })
}
