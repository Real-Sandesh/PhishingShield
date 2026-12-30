const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')

;(async () => {
  const { catalog, progressKey } = await import('./progress.js')
  const browser = await chromium.launch({ channel: 'chrome' })
  const baseURL = process.env.DETECTION_URL || 'http://localhost:4173'
  const account = { configured: false, user: { name: 'Demo' }, storageId: 'qa', cloudProgress: true }
  const key = progressKey(account.storageId)
  const quiz = catalog.quizzes[0]
  const path = '/academy/quizzes/' + quiz.id
  const complete = { kind: 'quizzes', id: quiz.id, time: Date.now() - 30000, max: quiz.questions.length, score: 9 }
  const rows = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || '[]'), key)
  const button = (page, name) => page.getByRole('button', { name, exact: true })
  const errors = []
  async function check(name, run) {
    const context = await browser.newContext({ baseURL, serviceWorkers: 'block' })
    context.setDefaultTimeout(12000)
    context.on('page', page => {
      page.on('dialog', dialog => dialog.accept())
      page.on('pageerror', error => errors.push(error.message))
    })
    await context.route('**/api/auth/session', route => route.fulfill({ json: account }))
    async function open(url) {
      const page = await context.newPage()
      await page.goto(url)
      return page
    }
    try {
      await run(open, context)
      assert.deepEqual(errors, [])
      console.log(name, 'passed')
    } finally { await context.close() }
  }
  try {
    await check('Competing tabs and stale attempts after reset', async open => {
      const a = await open(path)
      const b = await open(path)
      await b.locator('.option').first().waitFor()
      for (let i = 0; i < 3; i++) {
        await a.locator('.option').first().click()
        await button(a, 'Next question').click()
      }
      await button(b, 'Reload activity').click()
      await b.getByText('Question 4 of 10').waitFor()
      assert.equal((await rows(b))[0].answers.length, 3)
      await b.goto('/settings')
      await button(b, 'Reset progress').click()
      await button(a, 'Reload activity').click()
      await a.getByText('Question 1 of 10').waitFor()
      assert.deepEqual(await rows(a), [])
    })
    await check('Reset during delayed sync', async (open, context) => {
      const hold = Promise.withResolvers()
      const seen = Promise.withResolvers()
      await context.route('**/api/auth/progress', async route => {
        seen.resolve()
        await hold.promise
        await route.fulfill({ json: { owner: account.storageId, rows: [complete] } })
      })
      const page = await open('/settings')
      await page.evaluate(([k, row]) => localStorage.setItem(k, JSON.stringify([row])), [key, complete])
      await page.reload()
      await button(page, 'Sync now').click()
      await seen.promise
      await button(page, 'Reset progress').click()
      await page.getByText('Academy progress reset.').waitFor()
      const done = page.waitForResponse('**/api/auth/progress')
      hold.resolve()
      await (await done).finished()
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      assert.deepEqual(await rows(page), [])
      assert.equal(await page.getByText('Progress synced.').count(), 0)
    })
    await check('Storage failure, preference change and retry', async (open, context) => {
      await context.route('**/api/auth/progress', route => route.fulfill({ json: { owner: account.storageId, rows: [complete] } }))
      const page = await open('/settings')
      await page.evaluate(k => {
        const write = Storage.prototype.setItem
        Storage.prototype.setItem = function (name, value) {
          if (name === k && !window.retry) throw Error('Storage full')
          return write.call(this, name, value)
        }
      }, key)
      await button(page, 'Sync now').click()
      await page.getByText(/Could not save synced results/).waitFor()
      await page.getByLabel('Theme', { exact: true }).selectOption('dark')
      await page.getByText(/Storage unavailable/).waitFor()
      assert.deepEqual(await rows(page), [])
      await page.evaluate(() => { window.retry = true })
      await button(page, 'Sync now').click()
      await page.getByText('Progress synced.').waitFor()
      assert.deepEqual(await rows(page), [complete])
      assert.equal(await page.getByText(/Storage unavailable/).count(), 0)
    })
    await check('Delayed account and failed focus refresh', async (open, context) => {
      const gate = Promise.withResolvers()
      await context.route('**/api/auth/session', async route => {
        await gate.promise
        await route.fulfill({ json: account })
      })
      const page = await open('/academy/scenarios/fake-job-offer')
      await page.locator('main [role=status]').first().waitFor()
      assert.equal(await page.locator('.option').count(), 0)
      gate.resolve()
      await page.locator('.option').first().click()
      await page.locator('.feedback').waitFor()
      assert.equal((await rows(page))[0].kind, 'scenarios')
      await page.goto('/sms')
      await page.locator('.headerAuth a').filter({ hasText: 'Profile' }).waitFor({ state: 'attached' })
      await page.locator('#address').fill('Keep this draft')
      await context.route('**/api/auth/session', route => route.fulfill({ status: 503 }))
      await page.evaluate(() => window.dispatchEvent(new Event('focus')))
      await page.getByText(/Session refresh failed/).waitFor()
      assert.equal(await page.locator('#address').inputValue(), 'Keep this draft')
      await context.route('**/api/auth/session', route => route.fulfill({ json: { ...account, storageId: 'other' } }))
      await page.evaluate(() => window.dispatchEvent(new Event('focus')))
      await page.getByText(/Session refresh failed/).waitFor({ state: 'hidden' })
      assert.equal(await page.locator('#address').inputValue(), '')
    })
    await check('Report advice, recent labels and keyboard selection', async (open, context) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      const page = await open('/scanner')
      await page.locator('.headerAuth a').filter({ hasText: 'Profile' }).waitFor({ state: 'attached' })
      await page.keyboard.press('Control+k')
      const commands = page.getByRole('combobox', { name: 'Search commands' })
      await commands.press('ArrowDown')
      assert.equal(await commands.getAttribute('aria-activedescendant'), 'command-1')
      assert.equal(await page.locator('#command-1').getAttribute('aria-selected'), 'true')
      await commands.press('Escape')
      await page.locator('#address').fill('https://www.nrb.org.np/')
      await button(page, 'Scan URL').click()
      await button(page, 'Copy report').click()
      await page.getByText('Copied', { exact: true }).waitFor()
      const text = await page.evaluate(() => navigator.clipboard.readText())
      assert.match(text, /Verify the sender independently/)
      assert.doesNotMatch(text, /Avoid following the link|nrb\.org/)
      await page.goto('/email')
      await page.locator('#address').fill('Unrelated email draft')
      await button(page, 'Recent scans').click()
      await page.locator('.examples .history-item').first().click()
      await page.getByRole('heading', { name: /Saved report.*URL/ }).waitFor()
      assert.equal(await page.locator('#address').inputValue(), 'Unrelated email draft')
    })
    await check('Search, filters, retakes and source line numbers', async open => {
      const page = await open('/academy/scenarios')
      const card = page.locator('.curriculum .tile').first()
      const description = await card.locator('p').innerText()
      await page.getByRole('searchbox').fill(description)
      await card.click()
      await page.getByRole('link', { name: /All scenarios/i }).click()
      assert.equal(await page.getByRole('searchbox').inputValue(), description)
      await page.evaluate(([k, row]) => localStorage.setItem(k, JSON.stringify([row])), [key, complete])
      await page.goto(path)
      await page.locator('.option').first().click()
      await page.locator('.feedback').waitFor()
      await page.goto('/academy/lessons')
      await page.locator('.quizProgress').waitFor()
      await page.getByLabel('Completion', { exact: true }).selectOption('done')
      await page.locator('.curriculum .quizProgress').waitFor()
      await page.goto('/batch')
      await button(page, 'Scan links').click()
      await button(page, 'Load examples').click()
      assert.equal(await page.locator('main [role=alert]').count(), 0)
      await page.locator('#urls').fill('https://example.test/\n\nnot a url')
      await button(page, 'Scan links').click()
      assert.match(await page.locator('.pg-danger').innerText(), /Line 3/)
    })
  } finally { await browser.close() }
})().catch(error => { console.error(error); process.exitCode = 1 })
