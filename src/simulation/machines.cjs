const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 840 } })
    const issues = []
    const origin = process.env.DETECTION_URL || 'http://localhost:5174'
    context.on('page', (p) => p.on('pageerror', (e) => issues.push(e.stack || e.message)))
    context.on('request', (req) => {
      if (
        req.url().startsWith('http') &&
        (new URL(req.url()).origin !== origin || req.method() !== 'GET')
      )
        issues.push(req.url())
    })
    context.setDefaultTimeout(8000)
    const p = await context.newPage()
    const click = (p, name) => p.getByRole('button', { name, exact: true }).click()
    const snap = (name) =>
      p.screenshot({ path: process.env.TEMP + '/shield-machines' + name + '.png', fullPage: true })
    await p.goto(origin + '/simulation')
    await p.locator('.vm-setup select').last().selectOption('prize')
    await click(p, 'Start simulation')
    const [second] = await Promise.all([context.waitForEvent('page'), p.getByText('Pop out').click()])
    await second.getByRole('button', { name: 'Paste', exact: true }).waitFor()
    const other = await context.newPage()
    await other.route('**/api/auth/session', route =>
      route.fulfill({ json: { configured: false, user: { name: 'Other' }, storageId: 'other' } }))
    await other.goto(second.url())
    await other.getByText('Waiting for VM 1').waitFor()
    await click(second, 'Paste')
    await click(second, 'Go')
    await p.locator('.vm-demo').waitFor().catch(error => {
      console.error(issues)
      throw error
    })
    await second.locator('.vm-demo input[type=password]').waitFor()
    assert.equal(await second.getByRole('button', {name: 'Use demo account'}).count(), 0)
    await second.getByLabel('Email', {exact:true}).fill('learner')
    await second.getByLabel('Password', {exact:true}).fill('fictional-only')
    await second.getByLabel('Password', {exact:true}).press('Enter')
    await p.getByText('Submission received').waitFor()
    assert.equal(await p.locator('.vm-record bdi').first().innerText(), '.......')
    assert.doesNotMatch(await p.locator('.vm-record').innerText(), /learner|fictional-only/)
    assert.ok(await other.getByText('Waiting for VM 1').isVisible())
    assert.equal(await other.locator('.vm-demo').count(), 0)
    await other.close()
    const times = await p.locator('.vm-event time').evaluateAll(nodes => nodes.map(node => Date.parse(node.dateTime)))
    assert.equal(times.length, 5)
    assert.ok(times.every((time, i) => Number.isFinite(time) && (!i || time >= times[i - 1])))
    assert.match(await p.locator('.vm-event time').first().innerText(), /^\d{2}:\d{2}:\d{2}$/)
    assert.ok(await p.locator('.vm-log-date').first().isVisible())
    assert.equal(await p.locator('.vm-elapsed').count(), 0)
    await snap('Record')
    assert.equal(await p.locator('.vm-record li').count(), 5)
    await click(p, 'Reset simulation')
    await second.getByText('Waiting for VM 1').waitFor()
    assert.equal(await p.locator('.vm-event').count(), 0)
    await click(p, 'Start simulation')
    await second.close()
    const [participant] = await Promise.all([
      context.waitForEvent('page'),
      p.getByText('Pop out').click(),
    ])
    await participant.setViewportSize({ width: 320, height: 710 })
    const address = participant.getByLabel('Training address')
    await address.pressSequentially('wrong.test')
    assert.equal(await participant.getByRole('button', {name:'Go', exact:true}).count(), 0)
    await address.clear()
    await address.pressSequentially(await p.locator('.vm-link bdi').innerText())
    await address.press('Enter')
    const field = participant.getByLabel('Email', { exact: true })
    const passwordField = participant.getByLabel('Password', { exact: true })
    const submit = participant.getByRole('button', { name: 'Submit', exact: true })
    assert.equal(await participant.locator('.vm-sample').count(), 0)
    assert.equal(await field.getAttribute('placeholder'), 'student@example.com')
    assert.equal(await field.inputValue(), '')
    await field.pressSequentially('lorna.red@example.invalid')
    assert.equal(await field.inputValue(), 'lorna.red@example.invalid')
    assert.equal(await field.evaluate(input => input.type), 'text')
    assert.ok(await submit.isDisabled())
    await passwordField.pressSequentially('Practice-sample-82!')
    assert.equal(await passwordField.getAttribute('type'), 'password')
    await click(participant, 'Show password')
    assert.equal(await passwordField.getAttribute('type'), 'text')
    assert.equal(await passwordField.inputValue(), 'Practice-sample-82!')
    await click(participant, 'Hide password')
    assert.equal(await passwordField.getAttribute('type'), 'password')
    assert.ok(await submit.isEnabled())
    await passwordField.clear()
    assert.ok(await submit.isDisabled())
    await passwordField.fill('anything')
    await field.fill('student@gmail.com')
    assert.equal(await participant.getByText('Practice ID').count(), 0)
    assert.equal(await participant.getByRole('button', {name: 'Report phishing'}).count(), 0)
    assert.equal(await participant.locator('.vm-fields input, .vm-fields select').count(), 2)
    assert.ok(await submit.isEnabled())
    assert.ok(await participant.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await submit.click()
    await p.getByText('Submission received').waitFor()
    const record = await p.locator('.vm-record').innerText()
    assert.equal(await p.locator('.vm-record bdi').first().innerText(), '.......@gmail.com')
    assert.match(record, /Password · ••••••••/)
    assert.doesNotMatch(record, /lorna|sample-82|learner@|Practice-42|student|anything/)
    await click(p, 'Reset simulation')
    await participant.close()
    await click(p, 'Use dark theme')
    for (const lang of ['en', 'ne']) {
      await p.setViewportSize({ width: 1280, height: 840 })
      await p.locator('.headerAuth select').selectOption(lang)
      await p.locator('.vm-setup select').first().selectOption('microsoft')
      await p.locator('.vm-setup select').last().selectOption('copyright')
      for (const step of ['start', 'copy', 'go', 'stop']) {
        if (step === 'start') await p.locator('.sim-controls .primary').click()
        if (step === 'copy') await p.locator('.vm-link button').click()
        if (step === 'go') await p.locator('.vm-toolbar .primary').click()
        if (step === 'stop') await p.locator('.sim-controls button').first().click()
        for (const width of [1280, 1151, 1024, 821, 768, 640, 390, 320]) {
          await p.setViewportSize({ width, height: 800 })
          const bad = await p.evaluate(() =>
            [...document.querySelectorAll('html,.bar,.sim-box,.vm-toolbar,.vm-record')]
              .filter((n) => n.scrollWidth > n.clientWidth + 1)
              .map((n) => n.className || n.tagName),
          )
          if (bad.length) issues.push({ width, step, lang, bad })
          if (width === 390 && step === 'go') await snap(lang + 'Mobile')
        }
      }
      await p.locator('.sim-controls button').last().click()
    }
    assert.deepEqual(issues, [])
    console.log(
      'Two-tab address handoff, masked submission, event record, reset, stop and responsive checks passed',
    )
  } finally {
    await browser.close()
  }
})()
