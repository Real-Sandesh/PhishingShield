import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog, summarize, total, relatedLesson, findItem, loadProgress, saveAnswer } from './progress.js'
test('course contents have valid unique IDs, answers and lesson links', () => {
  for (const [kind, items] of Object.entries(catalog)) {
    assert.equal(items.length, new Set(items.map((x) => x.id)).size)
    for (const item of items) {
      if (kind === 'quizzes') {
        assert.ok(findItem('lessons', item.lessonId))
        for (const q of item.questions) assert.ok(q.options[q.correctAnswer])
      } else if (kind === 'scenarios') assert.equal(item.options.filter((o) => o.correct).length, 1)
      else assert.ok(item.content.every(block=>block.text||block.items||block.heading))
    }
  }
})
test('retries affect accuracy but never double-count progress', () => {
  const quiz = { kind: 'quizzes', id: catalog.quizzes[0].id, max: 3, score: 3 }
  const failed = { ...quiz, score: 1 }
  assert.equal(summarize([]).accuracy, null)
  assert.equal(summarize([failed]).done, 2)
  assert.equal(summarize([failed]).complete('lessons', 'intro-phishing'), true)
  assert.equal(summarize([failed, quiz, quiz]).done, 2)
  assert.equal(summarize([failed, quiz]).accuracy, 67)
  const rows = Object.entries(catalog).flatMap(([kind, items]) =>
    items.map(({ id, questions }) => ({ kind, id, max: questions?.length ?? 1, score: questions?.length ?? 1 })),
  )
  assert.equal(summarize(rows).done, total)
  assert.equal(summarize(rows).percent, 100)
  assert.equal(summarize(rows).target, undefined)
})
test('linked lessons require all answers and draft attempts do not affect accuracy', () => {
  for (const quiz of catalog.quizzes) {
    let rows = [{ kind: 'lessons', id: quiz.lessonId, time: 1, max: 0, score: 0 }]
    assert.equal(summarize(rows).done, 0)
    const answers = quiz.questions.map(q => (q.correctAnswer + 1) % q.options.length)
    for (let n = 1; n < answers.length; n++) {
      rows = saveAnswer(rows, quiz, answers.slice(0, n), n + 1)
      const status = summarize(rows)
      assert.equal(status.done, 0)
      assert.equal(status.accuracy, null)
      assert.equal(status.target.id, quiz.id)
      assert.equal(status.draft('lessons', quiz.lessonId).answers.length, n)
      assert.equal(status.draft('quizzes', quiz.id).answers.length, n)
    }
    rows = saveAnswer(rows, quiz, answers, 10)
    assert.equal(rows.length, 2)
    const status = summarize(rows)
    assert.equal(status.done, 2)
    assert.equal(status.accuracy, 0)
    assert.equal(status.draft('quizzes', quiz.id), undefined)
    assert.equal(status.complete('lessons', quiz.lessonId), true)
    assert.equal(status.complete('quizzes', quiz.id), true)
  }
})
test('untrusted browser records cannot earn progress', (t) => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const valid = { kind: 'lessons', id: catalog.lessons[3].id, time: 123, score: 0, max: 0 }
  const [draft] = saveAnswer([], catalog.quizzes[0], [0], 124)
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: () =>
        JSON.stringify([
          valid,
          draft,
          { ...draft, answers: [99] },
          { ...draft, answers: [0, 0, 0] },
          { ...draft, answers: [] },
          null,
          { ...valid, kind: 'constructor' },
          { ...valid, score: 5 },
          { ...valid, id: 'invalid' },
        ]),
    },
  })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
  assert.deepEqual(loadProgress(), [])
  assert.deepEqual(loadProgress('alice'), [valid, draft])
})
test('findings select related Academy material', () => {
  for (const [id, expected] of [
    ['disguise', 'fake-websites'],
    ['wallet', 'otp-digital-wallet'],
    ['sender', 'suspicious-emails'],
    ['short', 'suspicious-links'],
  ]) {
    const link = relatedLesson({ type: 'url', findings: [{ id }] })
    assert.equal(link, expected)
    assert.ok(findItem('lessons', link))
  }
})
