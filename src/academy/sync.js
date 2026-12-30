import { findItem, legacyQuiz, preserveDays } from './progress.js'

// Allow only completed course results. Never copy free text, drafts or scanner records.
export function snapshot(rows) {
  const latest = new Map()
  for (const row of rows) {
    if (!row || row.answers) continue
    const {kind,id,time,score,max} = row
    if (kind !== 'quizzes' && kind !== 'scenarios') continue
    const item = findItem(kind,id)
    if (!item || (max !== (item.questions?.length ?? 1) && !(kind === 'quizzes' && legacyQuiz(id,max)))) continue
    if (!Number.isSafeInteger(time) || time <= 0 || time > Date.now()+300000 ||
        !Number.isInteger(score) || score < 0 || score > max) continue
    // A later failed scenario does not erase a previous pass.
    const key = kind+'/'+id
    const old = latest.get(key)
    if (old && (kind === 'scenarios' && old.score !== score ? old.score > score : old.time >= time)) continue
    latest.set(key,{kind,id,time,score,max})
  }
  return [...latest.values()]
}
export function mergeProgress(rows, remote) {
  const key = r => [r.kind,r.id,r.time,r.score,r.max].join('/')
  const known = new Set(rows.filter(r => !r.answers).map(key))
  const merged = [...rows, ...snapshot(remote).filter(r => !known.has(key(r)))]
    .sort((a,b) => b.time-a.time)
  const latest = new Map()
  for (const row of merged) {
    if (row.kind === 'quizzes' && !row.answers && !latest.has(row.id)) latest.set(row.id, row)
  }
  const superseded = new Map()
  for (const row of merged) {
    const completion = latest.get(row.id)
    if (row.answers && completion && completion.time >= row.time) superseded.set(completion, row)
  }
  return merged.filter(row => !row.answers || !latest.has(row.id) || latest.get(row.id).time < row.time)
    .map(row => preserveDays(row, superseded.get(row)))
}
