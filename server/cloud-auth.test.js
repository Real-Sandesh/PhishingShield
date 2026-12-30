import test from 'node:test'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import handler from '../api/cloud-auth.js'

test('cloud auth keeps credentials server-side and verifies cookie sessions', async t => {
  const origin = 'https://test.example'
  const url = 'https://test.supabase.co'
  const key = 'sb_publishable_' + 'example'
  const secret = 'sb_secret_' + 'example'
  const env = { SUPABASE_SECRET_KEY: secret, APP_ORIGIN: origin, SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key, SUPABASE_GOOGLE_ENABLED: 'true' }
  const before = { ...process.env }
  Object.assign(process.env, env)
  t.after(() => {
    for (const name in env) {
      if (before[name] === undefined) delete process.env[name]
      else process.env[name] = before[name]
    }
  })
  const jar = new Map()
  async function request(action, body, source = origin) {
    const headers = {}
    const req = { url: '/api/cloud-auth?action=' + action, method: body ? 'POST' : 'GET', body,
      headers: { origin: source, 'content-type': 'application/json',
        cookie: [...jar].map(pair => pair.join('=')).join('; ') } }
    const res = {
      setHeader(k,v) { headers[k] = v },
      writeHead(status,h) { this.status = status; Object.assign(headers,h) },
      end(data) { this.body = data ? JSON.parse(data) : null },
    }
    await handler(req, res)
    for (const cookie of headers['Set-Cookie'] || []) {
      assert.match(cookie, /^__Host-ps-cloud/)
      assert.match(cookie, /HttpOnly/)
      assert.match(cookie, /Secure/)
      const [name,value] = cookie.split(';')[0].split('=')
      if (value) jar.set(name,value)
      else jar.delete(name)
    }
    assert.ok(!JSON.stringify(res.body).includes(key))
    assert.ok(!JSON.stringify(res.body).includes(secret))
    assert.ok(!JSON.stringify(res.body).includes('access_token'))
    return { ...res, headers }
  }
  const user = { id: 'example', email: 'demo@example.org', user_metadata: {}, app_metadata: {provider:'email'} }
  const calls = []
  let reserved = false
  let challenge
  let oauthPassword = null
  let oauthIdentities = ['google', 'email']
  t.mock.method(globalThis, 'fetch', async (input, init) => {
    const target = new URL(input)
    calls.push(target.pathname)
    if (target.pathname.endsWith('/logout')) return new Response(null,{status:204})
    if (target.pathname.endsWith('/account_email_status')) {
      assert.equal(init.headers.apikey, secret)
      const { address } = JSON.parse(init.body)
      return Response.json(address === 'google@gmail.com' ? 'taken' :
        address === user.email && reserved ? 'password' : 'available')
    }
    if (target.pathname.endsWith('/resolve_login_username')) {
      assert.equal(init.headers.apikey, secret)
      assert.equal(init.headers.cookie, undefined)
      const { login_name } = JSON.parse(init.body)
      return Response.json(reserved && login_name === 'learner' ? user.email : null)
    }
    if (target.pathname.endsWith('/signup')) {
      const body = JSON.parse(init.body)
      assert.equal(body.data.login_username, 'Learner')
      reserved = true
      user.user_metadata.login_username = body.data.login_username
      return Response.json(user)
    }
    if (target.pathname.endsWith('/token') && target.searchParams.get('grant_type') === 'password') {
      assert.equal(JSON.parse(init.body).email, user.email)
    }
    if (target.pathname.endsWith('/recover')) {
      assert.equal(JSON.parse(init.body).email, user.email)
      return Response.json({})
    }
    if (target.pathname.endsWith('/verify')) {
      const body = JSON.parse(init.body)
      assert.equal(body.type, 'recovery')
      if (body.token !== '12345678') return Response.json({ message: 'expired' }, { status: 403 })
    }
    if (target.pathname.endsWith('/token') && target.searchParams.get('grant_type') === 'pkce') {
      const { auth_code, code_verifier } = JSON.parse(init.body)
      if (auth_code === 'expired' || !code_verifier) return Response.json({ message: 'expired' }, { status: 403 })
      if (auth_code !== 'demo')
        assert.equal(createHash('sha256').update(code_verifier).digest('base64url'), challenge)
      const identities = oauthIdentities.map(provider => ({
        provider, identity_data: { email: user.email, email_verified: auth_code !== 'unverified' },
      }))
      return Response.json({ user: { ...user, identities }, provider_token: 'provider',
        access_token: 'example', refresh_token: 'refresh', expires_in: 3600, token_type: 'bearer' })
    }
    if (target.pathname.endsWith('/user')) {
      if (init.method === 'PUT' && JSON.parse(init.body).password) {
        oauthPassword = JSON.parse(init.body).password
        return Response.json(user)
      }
      if (init.method === 'PUT') user.user_metadata = JSON.parse(init.body).data
      return Response.json(user)
    }
    return Response.json({ user, access_token: 'example', refresh_token: 'refresh', expires_in: 3600, token_type:'bearer' })
  })
  assert.equal((await request('session')).body.emailAuth, true)
  const login = { username:user.email, password:'example passphrase' }
  assert.equal((await request('login', login, 'https://other.example')).status,403)
  assert.equal(calls.length,0)
  const registration = { username: 'Learner', password: login.password, email: user.email }
  assert.equal((await request('register', login)).status, 400)
  assert.equal((await request('register', registration)).body.error, 'confirmEmail')
  assert.equal((await request('register', { ...registration, username: 'LEARNER' })).status, 409)
  assert.deepEqual((await request('login', { ...login, username: 'unknown' })).body, { error: 'credentials' })
  assert.equal((await request('register', { ...registration, username: 'Another', email: 'GOOGLE@gmail.com' })).status, 409)
  assert.equal((await request('register', { ...registration, username: 'Another' })).status, 409)
  assert.equal(calls.filter(path => path.endsWith('/signup')).length, 1)
  const alias = await request('login', { ...login, username: 'LeArNeR' })
  assert.equal(alias.status, 200)
  assert.equal(alias.body.user.username, 'Learner')
  await request('logout', {})
  delete process.env.SUPABASE_SECRET_KEY
  assert.equal((await request('login', { ...login, username: 'Learner' })).status, 503)
  const result = await request('login',login)
  process.env.SUPABASE_SECRET_KEY = secret
  assert.equal(alias.body.storageId, result.body.storageId)
  assert.equal(result.status,200)
  assert.ok(jar.size)
  const session = await request('session')
  assert.equal(session.body.user.email,user.email)
  assert.equal(session.body.storageId,result.body.storageId)
  assert.ok(calls.includes('/auth/v1/user'))
  assert.equal((await request('profile',{displayName:'Reader',bio:''})).body.user.name,'Reader')
  const owner = session.body.storageId
  const row = {kind:'scenarios',id:'fake-job-offer',time:123,score:1,max:1}
  const sync = {owner,clear:false,rows:[{...row,extra:'private'}]}
  assert.equal((await request('progress',{...sync,owner:'other'})).status,403)
  assert.equal((await request('progress',{...sync,rows:[{...row,answers:[0]}]})).status,400)
  assert.deepEqual((await request('progress',sync)).body.rows,[row])
  assert.deepEqual((await request('progress',{...sync,rows:[]})).body.rows,[row])
  assert.deepEqual((await request('progress',{...sync,clear:true,rows:[]})).body.rows,[])
  assert.equal((await request('logout',{})).status,200)
  assert.equal((await request('session')).body.user,null)
  const forgot = { email: user.email }
  const unknown = await request('forgot', { email: 'missing@example.org' })
  const oauthOnly = await request('forgot', { email: 'google@gmail.com' })
  const known = await request('forgot', forgot)
  assert.deepEqual(known.body, { sent: true })
  assert.deepEqual(known.body, unknown.body)
  assert.deepEqual(known.body, oauthOnly.body)
  assert.equal(calls.filter(path => path.endsWith('/recover')).length, 1)
  const reset = { ...forgot, code: '12345678', password: 'new example password' }
  assert.equal((await request('reset', reset, 'https://other.example')).status, 403)
  assert.equal((await request('reset', { ...reset, code: '00000000' })).body.error, 'invalidCode')
  assert.deepEqual((await request('reset', reset)).body, { reset: true })
  assert.equal(jar.size, 0)
  delete process.env.SUPABASE_SECRET_KEY
  const features = (await request('session')).body
  assert.equal(features.googleRecovery, true)
  assert.equal(features.emailRecovery, false)
  assert.equal((await request('forgot', forgot)).body.error, 'mailUnavailable')
  const change = { google: true, password: 'updated after google verification' }
  assert.equal((await request('reset', change)).body.error, 'expiredVerification')
  async function recover(code) {
    const start = await request('google%2Frecover')
    const link = new URL(start.headers.Location)
    challenge = link.searchParams.get('code_challenge')
    assert.ok(challenge)
    assert.equal(link.searchParams.get('redirect_to'), origin + '/api/auth/google/callback')
    const callback = await request('google%2Fcallback&code=' + code)
    assert.equal(callback.headers.Location, '/login?reset=google')
    const session = (await request('session')).body
    assert.equal(session.googleResetPending, true)
    assert.equal(session.user, null)
    assert.equal((await request('reset', change, 'https://other.example')).status, 403)
    return request('reset', change)
  }
  await request('google%2Frecover')
  assert.equal((await request('google%2Fcallback&error=access_denied')).headers.Location, '/login?error=cancelled')
  assert.equal(jar.size, 0)
  assert.equal((await recover('expired')).body.error, 'expiredVerification')
  assert.equal((await recover('unverified')).body.error, 'expiredVerification')
  oauthIdentities = ['google']
  assert.equal((await recover('googleOnly')).body.error, 'noPassword')
  assert.equal(oauthPassword, reset.password)
  oauthIdentities = ['email', 'google']
  assert.deepEqual((await recover('verified')).body, { reset: true })
  assert.equal(oauthPassword, change.password)
  assert.equal(jar.size, 0)
  assert.equal((await request('reset', change)).body.error, 'expiredVerification')
  assert.equal((await request('session')).body.user, null)
  process.env.SUPABASE_SECRET_KEY = secret
  await request('google%2Frecover')
  const google = new URL((await request('google')).headers.Location)
  assert.equal(google.searchParams.get('redirect_to'),origin+'/api/auth/google/callback')
  assert.ok(google.searchParams.has('code_challenge'))
  assert.equal((await request('google%2Fcallback&code=demo')).headers.Location,'/login')
})
