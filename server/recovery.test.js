import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createAuth } from './auth.js'
import { createApi } from './index.js'
import { openAccounts } from './accounts.js'
import { challenges } from './accountMail.js'

test('one mailbox across Google and password accounts, in both orders', async t => {
  const db = openAccounts(':memory:')
  t.after(() => db.close())
  const google = { sub: 'google-subject', email: 'sam.ple@gmail.com' }
  assert.equal(db.google(google).loginCount, 1)
  const password = 'example test passphrase'
  assert.ok(!await db.local('register', 'Alice', password, 'sample+tag@gmail.com'))
  assert.equal(db.localUsername(google.email), undefined)
  assert.ok(await db.local('register', 'Alice', password, 'another@gmail.com'))
  assert.ok(!db.google({ sub: 'other', email: 'an.other@googlemail.com' }))
  assert.ok(!db.google({ ...google, email: 'ANOTHER@gmail.com' }))
  assert.equal(db.google(google).loginCount, 2)
  assert.equal(db.taken('other', 'sam.ple@example.org'), false)
  assert.ok(db.google({ sub: 'work', email: 'sam.ple@example.org' }))
  assert.equal(db.taken('other', 'sample@example.org'), false)
})

test('email challenges expire, limit guesses, and are bound to owner and purpose', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: 100000 })
  let code
  const codes = challenges(async message => { code = message.code })
  const email = 'test@example.org'
  await codes.issue(email, 'reset', 'member')
  assert.equal(codes.consume(email, 'register', 'member', code), false)
  assert.equal(codes.consume(email, 'reset', 'other', code), false)
  t.mock.timers.tick(600001)
  assert.equal(codes.consume(email, 'reset', 'member', code), false)
  await codes.issue(email, 'reset', 'member')
  for (let i = 0; i < 5; i++) assert.equal(codes.consume(email, 'reset', 'member', 'wrong'), false)
  assert.equal(codes.consume(email, 'reset', 'member', code), false)
})

test('registration confirmation, private recovery, one-time reset and session invalidation', async t => {
  const origin = 'http://localhost:5174'
  const inbox = []
  const api = createApi(undefined, createAuth({ database: ':memory:', origin, clientId: '', clientSecret: '',
    sendCode: async message => { inbox.push(message) } }))
  api.listen(0, '127.0.0.1')
  await once(api, 'listening')
  t.after(() => api.close())
  const call = (action, body, cookie = '', source = origin) =>
    fetch('http://127.0.0.1:' + api.address().port + '/api/auth/' + action, {
      method: body ? 'POST' : 'GET', headers: { origin: source, cookie, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
  const email = 'alice@example.org'
  const signup = { username: 'Alice', email, password: 'example original password' }
  const pending = await call('register', signup)
  assert.equal((await pending.json()).error, 'verifyEmail')
  assert.equal(pending.headers.get('set-cookie'), null)
  assert.equal(inbox[0].purpose, 'register')
  const created = await call('register', { ...signup, code: inbox[0].code })
  const id = (await created.json()).storageId
  const session = created.headers.get('set-cookie').split(';')[0]
  assert.equal((await call('forgot', { email }, '', 'https://other.example')).status, 403)
  const missing = await call('forgot', { email: 'missing@example.org' })
  assert.equal(inbox.length, 1)
  const sent = await call('forgot', { email: email.toUpperCase() })
  assert.deepEqual(await sent.json(), await missing.json())
  assert.equal(inbox[1].purpose, 'reset')
  await call('forgot', { email })
  assert.equal(inbox.length, 2)
  const reset = { email, code: inbox[1].code, password: 'example updated password' }
  assert.equal((await call('reset', { ...reset, password: 'short' })).status, 400)
  assert.equal((await call('reset', { ...reset, email: 'missing@example.org' })).status, 400)
  const done = await call('reset', reset)
  assert.deepEqual(await done.json(), { reset: true })
  assert.equal(done.headers.get('set-cookie'), null)
  assert.equal((await call('reset', reset)).status, 400)
  assert.equal((await (await call('session', undefined, session)).json()).user, null)
  assert.equal((await call('login', signup)).status, 401)
  const signedIn = await call('login', { username: email, password: reset.password })
  assert.equal((await signedIn.json()).storageId, id)
})

test('Google recovery requires a verified matching Gmail and never signs in or creates another account', async t => {
  const origin = 'http://localhost:5174'
  let nonce, email
  const client = {
    generateCodeVerifierAsync: () => ({ codeVerifier: 'verifier', codeChallenge: 'challenge' }),
    generateAuthUrl(opts) {
      nonce = opts.nonce
      return 'https://accounts.google.com/?state=' + opts.state
    },
    getToken: () => ({ tokens: { id_token: 'example' } }),
    verifyIdToken: () => ({ getPayload: () => ({
      iss: 'https://accounts.google.com', aud: 'app', sub: 'sample', nonce,
      exp: Date.now() / 1000 + 60, email, email_verified: true,
    }) }),
  }
  const api = createApi(undefined, createAuth({ database: ':memory:', origin, client,
    sendCode: null, clientId: 'app', clientSecret: 'test' }))
  api.listen(0, '127.0.0.1')
  await once(api, 'listening')
  t.after(() => api.close())
  const call = (action, body, cookie = '') =>
    fetch('http://127.0.0.1:' + api.address().port + '/api/auth/' + action, {
      method: body ? 'POST' : 'GET', headers: { origin, cookie, 'content-type': 'application/json' },
      redirect: 'manual', body: JSON.stringify(body),
    })
  async function google(address, action = 'google/recover') {
    email = address
    const start = await call(action)
    const state = new URL(start.headers.get('location')).searchParams.get('state')
    return call('google/callback?code=abc&state=' + state, undefined, start.headers.get('set-cookie').split(';')[0])
  }
  const emailAddress = 'example+learn@gmail.com'
  const signup = { username: 'Learner', email: emailAddress, password: 'first example password' }
  const created = await call('register', signup)
  const id = (await created.json()).storageId
  assert.ok(id)
  assert.equal((await google('someone@example.org')).headers.get('location'), '/login?error=googleMailbox')
  assert.equal((await google('unknown@gmail.com')).headers.get('location'), '/login?error=noPassword')
  assert.equal((await google('example@gmail.com', 'google')).headers.get('location'), '/login?error=usePassword')
  const result = await google('ex.ample@gmail.com')
  assert.equal(result.headers.get('location'), '/login?reset=google')
  const grant = result.headers.getSetCookie().find(c => c.startsWith('ps-recovery='))
  assert.match(grant, /HttpOnly/)
  const cookie = grant.split(';')[0]
  const session = await (await call('session', undefined, cookie)).json()
  assert.equal(session.user, null)
  assert.equal(session.recoveryEmail, emailAddress)
  const reset = { email: emailAddress, google: true, password: 'updated example password' }
  assert.equal((await call('reset', reset)).status, 400)
  assert.equal((await call('reset', { ...reset, email: 'other@gmail.com' }, cookie)).status, 400)
  assert.equal((await call('reset', reset, cookie)).status, 200)
  assert.equal((await call('reset', reset, cookie)).status, 400)
  const login = await call('login', { username: signup.username, password: reset.password })
  assert.equal((await login.json()).storageId, id)
  assert.equal((await google('sample@gmail.com', 'google')).headers.get('location'), '/login')
  assert.equal((await call('register', { ...signup, username: 'Different', email: 'sam.ple+extra@gmail.com' })).status, 409)
})
