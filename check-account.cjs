const { chromium } = require('playwright-core')
const { once } = require('node:events')
const assert = require('node:assert/strict')
;(async () => {
  const { createApi } = await import('./server/index.js')
  const { createAuth } = await import('./server/auth.js')
  const base = process.env.DETECTION_URL || 'http://localhost:5174'
  const inbox = []
  const api = createApi(
    undefined,
    createAuth({
      database: ':memory:',
      sendCode: async message => { inbox.push(message) },
      origin: base,
      clientId: '',
      clientSecret: '',
    }),
  )
  api.listen(0, '127.0.0.1')
  await once(api, 'listening')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ colorScheme: 'dark', viewport: { width: 375, height: 800 } })
    page.setDefaultTimeout(7000)
    const issues = []
    page.on('pageerror', (e) => issues.push(e.message))
    await page.route('**/api/auth/**', async (route) => {
      const request = route.request()
      const res = await route.fetch({
        url: 'http://127.0.0.1:' + api.address().port + new URL(request.url()).pathname,
      })
      await route.fulfill({ response: res })
    })
    // Hold session discovery until the scanner is interactive, then restore a member.
    const session = '**/api/auth/session'
    const request = new Promise(resolve => page.route(session, route => resolve(route), { times: 1 }))
    await page.goto(base + '/')
    const pending = await request
    const draft = page.locator('input[inputmode=url]').first()
    await draft.fill('https://example.test/')
    await pending.fulfill({ json: { configured: false, user: { name: 'Tester' }, storageId: 'tester' } })
    await page.locator('.headerAuth a').filter({ hasText: 'Profile' }).waitFor({state:'attached'})
    assert.equal(await draft.inputValue(), 'https://example.test/')
    const activity = async () => {
      await page.goto(base + '/')
      await page.getByRole('button', { name: 'Try an example' }).click()
      await page.locator('.examples button').first().click()
      await page.getByRole('button', { name: 'Scan URL' }).click()
      await page.locator('.verdict').waitFor()
      await page.goto(base + '/academy/lessons/password-safety')
      await page.getByText('Take quiz').click()
      await page.locator('.option').first().click()
      await page.getByText('Next question').waitFor()
    }
    const guestHistory = async () => {
      await page.goto(base + '/history?report=123')
      await page.getByText(/Guest activity isn’t saved/).waitFor()
      assert.equal(await page.locator('.records, .verdict').count(), 0)
      await page.locator('main a[href="/login"]').first().click()
    }
    await activity()
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => /academy|detection/.test(k))), [])
    await guestHistory()
    await page.evaluate(() => localStorage.setItem('phishingshield.theme', 'dark'))
    await page.reload()
    await page.locator('.site.light').waitFor()
    assert.equal(await page.locator('.google').count(), 0)
    await page.getByText('New here? Create an account').click()
    const enter = async (name = 'Example_User') => {
      await page.locator('#username').fill(name)
      const creating = await page.locator('#email').count()
      if (creating) await page.locator('#email').fill(name + '@example.org')
      await page.locator('#password').fill('example local test only')
      await page.locator('.credentials button[type=submit]').click()
      if (creating) {
        await page.locator('#code').waitFor()
        assert.equal(inbox.at(-1).purpose, 'register')
        await page.fill('#code', inbox.at(-1).code)
        await page.locator('.credentials button[type=submit]').click()
      }
      await page.locator('.accountFacts').waitFor()
    }
    await page.getByLabel('Email', { exact: true }).waitFor()
    assert.ok(await page.locator('#email').evaluate(element => element.required && element.type === 'email'))
    await enter()
    await page.getByText('example_user@example.org', { exact: true }).waitFor()
    await activity()
    await page.goto(base + '/login')
    await page.getByText('Edit profile').click()
    await page.locator('#displayName').fill('New Name')
    const bio = 'Testing the Academy <b>display as text</b>'
    await page.locator('#bio').fill(bio)
    await page.getByText('Save profile').click()
    await page.getByText('Profile saved.').waitFor()
    await page.reload()
    await page.getByText('New Name').waitFor()
    await page.locator('.accountFacts').waitFor()
    await page.getByRole('button', { name: 'Sign out' }).click()
    await guestHistory()
    await page.getByText('New here? Create an account').click()
    await enter('Other_User')
    await page.goto(base + '/history')
    await page.getByText('No saved activity yet.').waitFor()
    await page.goto(base + '/login')
    await page.getByRole('button', { name: 'Sign out' }).click()
    await page.getByLabel('Username or email').waitFor()
    await enter('EXAMPLE_USER@example.org')
    await page.goto(base + '/history')
    await page.locator('.records tbody tr').nth(1).waitFor()
    assert.equal(await page.locator('.records tbody tr').count(), 2)
    await page.goto(base + '/login')
    await page.getByText('New Name').waitFor()
    await page.getByText(bio, { exact: true }).waitFor()
    assert.equal(await page.locator('.authCard b').filter({ hasText: 'display as text' }).count(), 0)
    assert.equal(await page.locator('.accountFacts dd').last().innerText(), '2')
    await page.getByRole('button', { name: 'Sign out' }).click()
    await page.getByLabel('Username or email').waitFor()
    await enter('example_user')
    assert.equal(await page.locator('.accountFacts dd').last().innerText(), '3')
    await page.getByRole('button', { name: 'Sign out' }).click()
    await page.getByText('Forgot password?').click()
    await page.fill('#email', 'example_user@example.org')
    const submit = () => page.locator('.credentials button[type=submit]').click()
    await submit()
    await page.locator('#code').waitFor()
    assert.equal(inbox.at(-1).purpose, 'reset')
    await page.fill('#code', inbox.at(-1).code)
    await page.fill('#password', 'updated temporary passphrase')
    await page.fill('#repeat', 'a different passphrase')
    await submit()
    await page.getByText('The passwords do not match.').waitFor()
    await page.fill('#repeat', 'updated temporary passphrase')
    await submit()
    await page.getByText('Password updated. Sign in with your new password.').waitFor()
    await page.fill('#username', 'example_user')
    await page.fill('#password', 'updated temporary passphrase')
    await submit()
    await page.locator('.accountFacts').waitFor()
    await page.getByText('New Name').waitFor()
    await page.locator('.controls .icon-button:has(.lucide-moon)').click()
    await page.reload()
    await page.locator('.site.dark .accountFacts').waitFor()
    await page.locator('.authCard select').selectOption('ne')
    await page.setViewportSize({ width: 320, height: 760 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    assert.deepEqual(issues, [])
    console.log(
      'Email verification, password recovery, sign-in by email and username, account history, logout and Nepali mobile profile passed',
    )
  } finally {
    api.close()
    await browser.close()
  }
})()
