import { lessons } from './data/lessons.js'
import { quizzes } from './data/quizzes.js'
import { scenarios } from './data/scenarios.js'

export const progressKey = (owner) => owner && 'phishingshield.academy.v1.' + owner
export const catalog = { lessons, quizzes, scenarios }
export const names = { lessons: 'Lesson', quizzes: 'Quiz', scenarios: 'Scenario' }
export const total = Object.values(catalog).flat().length
export function findItem(kind, id) {
  return Object.hasOwn(catalog, kind) && catalog[kind].find((item) => item.id === id)
}
export const lessonQuiz = (id) => quizzes.find((quiz) => quiz.lessonId === id)

export function learningDay(time) {
  const date = new Date(time)
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
}

// Keep one timestamp per earlier day of an attempt, even after completion.
export function preserveDays(attempt, previous) {
  if (!previous) return attempt
  const known = new Set([learningDay(attempt.time)])
  const prior = [...(attempt.prior || []), ...(previous.prior || []), previous.time].filter(time => {
    const day = learningDay(time)
    if (known.has(day)) return false
    known.add(day)
    return true
  })
  return prior.length ? { ...attempt, prior } : attempt
}

export function quizRevision(rows, id) {
  const latest = rows.find(row => row.kind === 'quizzes' && row.id === id)
  return latest ? JSON.stringify([latest.time, latest.answers, latest.score, latest.max]) : ''
}

// A partial attempt stores original option indices so shuffling never changes the score.
export function saveAnswer(rows, quiz, answers, time) {
  const max = quiz.questions.length
  const score = answers.filter((answer, i) => answer === quiz.questions[i].correctAnswer).length
  const attempt = { kind: 'quizzes', id: quiz.id, time, score, max }
  if (answers.length < max) attempt.answers = answers
  const previous = rows.find(row => row.kind === 'quizzes' && row.id === quiz.id && row.answers)
  return [preserveDays(attempt, previous), ...rows.filter(row => !(row.kind === 'quizzes' && row.id === quiz.id && row.answers))]
}

// Preserve credit on the original scale for all five expanded quizzes.
const originalQuizzes = new Set(['phishing-basics', 'email-spotting', 'fake-websites', 'qr-nepal-check', 'jobs-nepal-check'])
export const legacyQuiz = (id, max) => max === 3 && originalQuizzes.has(id)

export function loadProgress(owner, strict = false) {
  if (!owner) return []
  try {
    const raw = JSON.parse(localStorage.getItem(progressKey(owner)) ?? '[]')
    if (!Array.isArray(raw)) throw Error('Invalid Academy storage')
    return raw
      .filter((row) => {
        if (
          !row ||
          typeof row.kind !== 'string' ||
          !Number.isSafeInteger(row.time) ||
          row.time <= 0 ||
          row.time > 8640000000000000
        )
          return false
        const item = findItem(row.kind, row.id)
        if (!item) return false
        const max = item.questions?.length ?? (row.kind === 'lessons' ? 0 : 1)
        const original = row.kind === 'quizzes' && legacyQuiz(row.id, row.max)
        if (row.max !== max && !original) return false
        if ('answers' in row) {
          if (row.kind !== 'quizzes' || !Array.isArray(row.answers) ||
              !row.answers.length || row.answers.length >= row.max ||
              !row.answers.every((a, i) => Number.isInteger(a) && a >= 0 && a < item.questions[i].options.length))
            return false
          if (row.score !== row.answers.filter((a, i) => a === item.questions[i].correctAnswer).length)
            return false
        }
        return Number.isInteger(row.score) && row.score >= 0 && row.score <= row.max
      })
      .map(({ kind, id, time, score, max, answers, prior }) => ({
        kind, id, time, score,
        // Keep historical scores on their original scale. Resume drafts on the expanded quiz.
        max: answers ? findItem(kind, id).questions.length : max,
        ...(answers ? { answers } : {}),
        ...(kind === 'quizzes' && Array.isArray(prior) ? {
          prior: prior.filter(t => Number.isSafeInteger(t) && t > 0 && t <= 8640000000000000).slice(0, 15),
        } : {}),
      }))
  } catch (err) {
    if (strict) throw err
    return []
  }
}
export function summarize(rows) {
  const passed = new Set()
  const drafts = new Map()
  for (const row of rows) {
    if (row.kind === 'quizzes') {
      const quiz = findItem('quizzes', row.id)
      if (!quiz) continue
      if (row.answers) {
        if (!drafts.has(row.id)) drafts.set(row.id, row)
      } else if (row.max === quiz.questions.length || legacyQuiz(row.id,row.max)) {
        passed.add('quizzes/' + row.id)
        passed.add('lessons/' + quiz.lessonId)
      }
    } else if (row.score === row.max && !(row.kind === 'lessons' && lessonQuiz(row.id))) {
      // Older versions let students mark a linked lesson complete before taking its quiz.
      passed.add(row.kind + '/' + row.id)
    }
  }
  const draft = (kind, id) => drafts.get(kind === 'lessons' ? lessonQuiz(id)?.id : kind === 'quizzes' ? id : null)
  const complete = (kind, id) => passed.has(kind + '/' + id)
  const counts = Object.fromEntries(
    Object.entries(catalog).map(([kind, items]) => [
      kind,
      items.filter((item) => complete(kind, item.id)).length,
    ]),
  )
  const quizzesTaken = rows.filter((r) => r.kind === 'quizzes' && !r.answers)
  const accuracy = quizzesTaken.length
    ? Math.round(
        (100 * quizzesTaken.reduce((n, r) => n + r.score, 0)) /
          quizzesTaken.reduce((n, r) => n + r.max, 0),
      )
    : null
  const remaining = Object.entries(catalog).flatMap(([kind, items]) =>
    items.filter((item) => !complete(kind, item.id)).map((item) => ({ kind, ...item })),
  )
  const retry = remaining.find((item) => rows.some((r) => r.kind === item.kind && r.id === item.id))
  const resume = drafts.values().next().value
  const target = resume ? { kind: 'quizzes', ...findItem('quizzes', resume.id) } : retry || remaining[0]
  return {
    complete,
    draft,
    counts,
    accuracy,
    done: passed.size,
    target,
    percent: Math.round((100 * passed.size) / total),
  }
}
export function relatedLesson({ type, findings }) {
  const has = (...ids) => findings.some((f) => ids.includes(f.id))
  if (has('wallet', 'bank')) return 'otp-digital-wallet'
  if (has('sender', 'replyTo', 'greeting')) return 'suspicious-emails'
  if (has('job', 'payment', 'urgent', 'scholarship')) return 'social-engineering'
  if (has('lookalike', 'brand', 'disguise', 'idn')) return 'fake-websites'
  if (has('secrets')) return 'password-safety'
  return type === 'email'
    ? 'suspicious-emails'
    : type === 'sms'
      ? 'otp-digital-wallet'
      : 'suspicious-links'
}
