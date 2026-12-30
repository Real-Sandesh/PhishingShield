import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog, saveAnswer, summarize, learningDay, quizRevision } from './progress.js'
import { mergeProgress, snapshot } from './sync.js'
import { changeReports, removeHistory, visibleActivities, scanTotals } from '../activityHistory.js'
import { readHistory, historyState } from '../components/detection/history.js'
import { historyKey, totalsKey, hiddenKey } from '../components/detection/storage.js'
import { summarize as report } from '../components/detection/riskSummary.js'

const quiz = catalog.quizzes[0]
const result = { kind: 'quizzes', id: quiz.id, time: 100, max: quiz.questions.length, score: 6 }

function mockStorage(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const db = new Map()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => db.get(key) ?? null,
    setItem: (key, value) => db.set(key, value),
    removeItem: key => db.delete(key),
  } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  return db
}

test('a new answer and completion preserve each earlier learning day once, locally', () => {
  const yesterday = new Date(2026, 11, 28, 12).getTime()
  const today = new Date(2026, 11, 29, 12).getTime()
  const answers = quiz.questions.map(q => q.correctAnswer)
  const first = saveAnswer([], quiz, answers.slice(0, 1), yesterday)
  const second = saveAnswer(first, quiz, answers.slice(0, 2), yesterday + 100)
  const third = saveAnswer(second, quiz, answers.slice(0, 3), today)
  const final = saveAnswer(third, quiz, answers, today + 100)
  assert.notEqual(quizRevision(first, quiz.id), quizRevision(second, quiz.id))
  assert.deepEqual(final[0].prior.map(learningDay), [learningDay(yesterday)])
  assert.equal(snapshot(final)[0].prior, undefined)
  assert.equal(summarize(final).done, 2)
})

test('all five previously short quizzes keep completion credit and sync at their original scale', () => {
  const ids = ['phishing-basics', 'email-spotting', 'fake-websites', 'qr-nepal-check', 'jobs-nepal-check']
  const rows = ids.map(id => ({ ...result, id, score: 2, max: 3 }))
  assert.equal(summarize(rows).done, 10)
  assert.deepEqual(snapshot(rows), rows)
})

test('a newer synced completion removes an obsolete draft and keeps a later retake', () => {
  const before = saveAnswer([], quiz, [0], 90)
  const merged = mergeProgress(before, [result])
  assert.deepEqual(merged, [result])
  assert.notEqual(summarize(merged).target?.id, quiz.id)
  const retake = saveAnswer(merged, quiz, [0], 110)
  assert.deepEqual(mergeProgress(retake, [result]), retake)
  assert.equal(summarize(retake).target.id, quiz.id)
})

test('malformed reports are isolated, and unreadable storage is never silently overwritten', t => {
  const db = mockStorage(t)
  const key = historyKey('a')
  db.set(key, JSON.stringify([null, { type: 'url', time: 2, ids: ['urgent'] }, { type: 'bad' }]))
  assert.equal(historyState('a').damaged, true)
  assert.equal(readHistory('a').length, 1)
  assert.ok(changeReports('a', { ...report('sms', []), time: 3 }))
  assert.equal(readHistory('a').length, 2)
  db.set(key, '{')
  assert.equal(changeReports('a', { ...report('sms', []), time: 4 }), false)
  assert.equal(db.get(key), '{')
})

test('same-millisecond reports can be deleted individually without reducing totals', t => {
  mockStorage(t)
  for (const type of ['sms', 'email']) assert.ok(changeReports('a', { ...report(type, []), time: 10 }))
  const [first, second] = readHistory('a')
  assert.notEqual(first.reportId, second.reportId)
  assert.equal(removeHistory('a', [first], []), '')
  assert.deepEqual(readHistory('a'), [second])
  assert.equal(scanTotals('a', [second]).count, 2)
})

test('a failed mixed deletion restores Academy visibility, then a retry prunes obsolete keys', t => {
  const db = mockStorage(t)
  db.set(hiddenKey('a'), JSON.stringify(['quizzes/old/1']))
  assert.ok(changeReports('a', { ...report('sms', []), time: 20 }))
  const items = [result, ...readHistory('a')]
  const write = localStorage.setItem
  localStorage.setItem = (k, v) => {
    if (k === totalsKey('a')) throw Error('Quota')
    write(k, v)
  }
  assert.equal(removeHistory('a', items, [result]), 'Unable to clear scan history.')
  assert.deepEqual(visibleActivities('a', [result]), [result])
  assert.equal(readHistory('a').length, 1)
  localStorage.setItem = write
  assert.equal(removeHistory('a', items, [result]), '')
  assert.deepEqual(visibleActivities('a', [result]), [])
  assert.equal(JSON.parse(db.get(hiddenKey('a'))).length, 1)
  assert.equal(scanTotals('a', []).count, 1)
})
