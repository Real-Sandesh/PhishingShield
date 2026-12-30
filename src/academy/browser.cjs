const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const base = process.env.DETECTION_URL || 'http://localhost:5174'
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const errors = []
    for (const width of process.env.FLOW_ONLY ? [] : [1440, 375, 320, 390, 430, 768, 1024, 1280, 1920]) {
      const page = await browser.newPage({ viewport: { width, height: 940 } })
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })
      if (process.env.AXE && [375,1440].includes(width))
        await page.addInitScript({ path: require.resolve('axe-core/axe.min.js') })
      page.setDefaultTimeout(12000)
      for (const route of [
        '/',
        '/academy/lessons',
        '/academy/quizzes',
        '/academy/scenarios',
        '/dashboard',
        '/settings',
        '/history',
        '/scanner',
        '/academy/lessons/password-safety',
        '/academy/quizzes/phishing-basics',
        '/academy/scenarios/fake-job-offer',
      ]) {
        await page.goto(base + route)
        await page.locator('h1').first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        if (route === '/')
          assert.equal(
            await page.locator('.tabs').evaluate((el) => getComputedStyle(el).display),
            'flex',
          )
        if (process.env.AXE && [375,1440].includes(width)) {
          const violations = await page.evaluate(async () =>
            (await window.axe.run()).violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
          )
          if (violations.length) errors.push([width, route, violations])
        }
        const overflow = await page.evaluate(() =>
          [...document.querySelectorAll('main *,header *,footer *')]
            .filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && !x.closest('.sr-only'))
            .map((x) => x.className.toString()),
        )
        if (overflow.length) errors.push([width, route, overflow])
        const scanner = ['/', '/scanner', '/detection', '/sms', '/email', '/qr', '/batch'].includes(route)
        assert.equal(await page.locator('header .privacy').count(), 0, route)
        assert.equal(await page.getByRole('switch', { name: 'Private mode' }).count(), Number(scanner), route)
        if ((width === 1440 || width === 375) && ['/', '/academy/lessons', '/dashboard'].includes(route))
          await page.screenshot({
            path: process.env.TEMP + '/merged' + route.split('/').pop() + width + '.png',
          })
      }
      console.log('Checked', width)
      await page.close()
    }
    assert.deepEqual(errors, [])
    const page = await browser.newPage({ viewport: { width: 390, height: 850 } })
    page.setDefaultTimeout(12000)
    await page.route('**/api/auth/session', route => route.fulfill({ json: { configured: false, user: { name: 'Tester' }, storageId: 'test' } }))
    page.on('dialog', (d) => d.accept())
    const click = (name) => page.getByRole('button', { name, exact: true }).click()
    await page.goto(base + '/')
    await click('Try an example')
    await page.locator('.examples button').first().click()
    await click('Scan URL')
    await page.locator('.verdict').waitFor()
    assert.equal(await page.locator('main a[href^="/academy"], footer a[href="/practice"]').count(), 0)
    await click('Menu')
    await page.locator('#navigation a[href="/academy"]').click()
    await page.locator('.curriculum a[href="/academy/lessons/fake-websites"]').click()
    await page.getByText('Take quiz').waitFor()
    assert.equal(await page.getByText('Mark complete').count(), 0)
    assert.equal(await page.locator('main a[href="/scanner"], main a[href="/simulation"], footer a[href="/notes"]').count(), 0)
    await page.getByText('Take quiz').click()
    const { quizzes } = await import('./data/quizzes.js')
    for (const [i, q] of quizzes[2].questions.entries()) {
      await page.locator('.question').filter({ hasText: q.question }).waitFor()
      const options = page.locator('.option')
      const choice = (await options.allTextContents()).findIndex(
        (text) => text.slice(1) === q.options[q.correctAnswer],
      )
      assert.ok(choice >= 0, 'Missing expected answer')
      await options.nth(choice).click()
      if (i === 0) {
        await page.goBack()
        await page.goto(base + '/academy/lessons')
        const partial = page.locator('.curriculum .tile').filter({hasText: quizzes[2].title})
        await partial.getByText('In progress · 1/' + quizzes[2].questions.length).waitFor()
        assert.equal(await partial.locator('.curriculum').getByText('Completed').count(), 0)
        await page.getByLabel('Completion', {exact: true}).selectOption('progress')
        assert.equal(await page.locator('.curriculum .tile').count(), 1)
        await partial.click()
        await page.reload()
      } else if (i + 1 < quizzes[2].questions.length) await click('Next question')
    }
    await page.getByText(/Final score/).waitFor()
    await page.getByRole('link', { name: 'Back to Academy' }).click()
    await page.locator('.curriculum .tile').filter({hasText: quizzes[2].title}).getByText('Completed').waitFor()
    await page.goto(base + '/academy/scenarios/fake-job-offer')
    const { scenarios } = await import('./data/scenarios.js')
    await page
      .locator('.option')
      .filter({ hasText: scenarios[1].options.find((o) => o.correct).text })
      .click()
    await page.getByText(/Final score/).waitFor()
    await page.goto(base + '/dashboard')
    await page.getByText(/3 of 25 complete/).waitFor()
    await page.locator('.activityRow a').filter({ hasText: 'URL scan' }).click()
    await page.locator('.verdict').waitFor()
    await page.getByText(/Academy · Identifying Fake Websites/).waitFor()
    await page.getByRole('button', { name: /Back to history/ }).click()
    await page.locator('.records tbody tr').first().waitFor()
    assert.equal(await page.locator('.records tbody tr').count(), 3)
    await page.getByLabel('Search history').fill('job')
    await click('Actions for Fake Job Offer')
    await click('Delete Fake Job Offer')
    await page.getByLabel('Search history').clear()
    await click('Actions for URL scan')
    await click('Delete URL scan')
    await page.reload()
    await page.getByText('1 of 1 record', { exact: true }).waitFor()
    await page.goto(base + '/settings')
    const [download] = await Promise.all([page.waitForEvent('download'), click('Export JSON')])
    const data = JSON.parse(require('node:fs').readFileSync(await download.path(), 'utf8'))
    assert.equal(data.academy.length, 2)
    assert.equal(data.totals.count, 1)
    assert.equal(data.academy.some(item => item.id === 'fake-job-offer'), true)
    assert.equal(data.scans.length, 0)
    await click('Reset progress')
    await page.getByText('Academy progress reset.').waitFor()
    await page.goto(base + '/scanner')
    const privacy = page.getByRole('switch', { name: 'Private mode' })
    await privacy.click()
    assert.equal(await privacy.getAttribute('aria-checked'), 'true')
    // A non-perfect score still completes the topic, but a partial attempt never does.
    await page.goto(base + '/academy/lessons/intro-phishing')
    await page.getByText('Take quiz').click()
    const intro = quizzes[0]
    const wrong = intro.questions[0].options.find((_, i) => i !== intro.questions[0].correctAnswer)
    await page.locator('.option').filter({ hasText: wrong }).click()
    await page.goBack()
    await page.getByText('Resume quiz', { exact: false }).waitFor()
    await page.goto(base + '/academy/quizzes')
    await page.locator('.curriculum .tile').filter({ hasText: intro.title }).getByText('In progress · 1/' + intro.questions.length).click()
    await page.getByText('Question 2 of ' + intro.questions.length).waitFor()
    await page.locator('.option').first().click()
    await page.reload()
    for (let n = 3; n <= intro.questions.length; n++) {
      await page.getByText('Question ' + n + ' of ' + intro.questions.length).waitFor()
      await page.locator('.option').first().click()
      if (n < intro.questions.length) await click('Next question')
    }
    await page.locator('.feedback').getByText(/Completed/).waitFor()
    assert.equal(await page.locator('.actions a[href^="/academy/quizzes/"]').count(), 0)
    assert.ok(await page.locator('.review section').count() >= 1)
    await page.getByRole('link', {name:'Back to Academy'}).click()
    await page.locator('.curriculum .tile').filter({hasText: 'Introduction to Phishing'}).getByText('Completed').waitFor()
    await page.goto(base + '/settings')
    await click('Reset progress')
    await page.goto(base + '/scanner')
    await click('Try an example')
    await page.locator('.examples button').first().click()
    await click('Scan URL')
    await page.locator('.verdict').waitFor()
    await page.goto(base + '/history')
    await page.getByText('No saved activity yet.').waitFor()
    await page.goto(base + '/settings')
    await click('Clear all data')
    await page.waitForLoadState('networkidle')
    assert.equal(await page.evaluate(() => localStorage.length), 0)
    await page.getByLabel('Theme', { exact: true }).selectOption('system')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.locator('.site.dark').waitFor()
    await page.getByLabel('Theme', { exact: true }).selectOption('light')
    await page.reload()
    await page.locator('.site.light').waitFor()
    await page.evaluate(() =>
      localStorage.setItem(
        'phishingshield.academy.v1.test',
        JSON.stringify(
          Array.from({ length: 12 }, (_, i) => ({
            kind: 'quizzes',
            id: 'phishing-basics',
            max: 3,
            score: i % 4,
            time: Date.now() - i * 60000,
          })),
        ),
      ),
    )
    await page.goto(base + '/history')
    await page.getByText('Page 1 of 2').waitFor()
    await click('Next')
    assert.equal(await page.locator('.records tbody tr').count(), 2)
    await page.locator('.records tbody tr').first().locator('.rowActions button').click()
    await page.locator('.records tbody tr').first().locator('.rowActions .error').click()
    await page.getByText('Page 2 of 2').waitFor()
    await page.waitForFunction(() => document.querySelectorAll('.records tbody tr').length === 1)
    await page.getByLabel('Sort history').selectOption('old')
    await page.getByText('Page 1 of 2').waitFor()
    assert.equal(await page.locator('.records tbody td:nth-child(2)').first().textContent(), '3/3')
    await click('Clear all history')
    await page.getByText('No saved activity yet.').waitFor()
    console.log('Integrated learning, saved reports, deletion, private scans and reset passed')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
