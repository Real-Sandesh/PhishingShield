import { summarize } from './riskSummary.js'
import { historyKey } from './storage.js'
export const reportKey = row => row.reportId || String(row.time)

// Preserve valid reports when one row is damaged. Never overwrite an unreadable list.
export function historyState(owner) {
  const rows = []
  if (!owner) return { rows }
  try {
    const raw = localStorage.getItem(historyKey(owner)) ?? '[]'
    if (raw.length > 12000) throw Error()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) throw Error()
    const used = new Set()
    for (const item of parsed) {
      if (rows.length === 6) break
      try {
        const { time, type, ids, reportId } = item
        if (!Number.isSafeInteger(time) || time <= 0 || time > 8640000000000000) continue
        const row = { ...summarize(type, ids), time }
        if (typeof reportId === 'string' && /^(?:[a-f0-9-]{36}|\d+-\d+)$/.test(reportId)) row.reportId = reportId
        let suffix = 0
        while (used.has(reportKey(row))) row.reportId = time + '-' + (++suffix)
        used.add(reportKey(row))
        rows.push(row)
      } catch { /* Skip just this report. */ }
    }
    return { rows, damaged: rows.length !== parsed.length }
  } catch {
    return { rows, damaged: true, unreadable: true }
  }
}
export const readHistory = owner => historyState(owner).rows

export function saveHistory(owner, rows) {
  if (!owner) return false
  const key = historyKey(owner)
  try {
    if (!rows.length) localStorage.removeItem(key)
    else
      localStorage.setItem(
        key,
        JSON.stringify(
          rows
            .slice(0, 6)
            .map(({ time, type, findings, reportId }) => ({
              time, type, ids: findings.map((f) => f.id), ...(reportId ? { reportId } : {}),
            })),
        ),
      )
    return true
  } catch {
    return false
  }
}
