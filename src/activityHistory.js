import { historyState, reportKey, saveHistory } from './components/detection/history.js'
import { summarize } from './components/detection/riskSummary.js'

// History visibility belongs to this browser, never to synced Academy progress.
import { hiddenKey, totalsKey } from './components/detection/storage.js'
const entryKey = row => [row.kind,row.id,row.time].join('/')

function hiddenEntries(owner) {
  const data = JSON.parse(localStorage.getItem(hiddenKey(owner)) || '[]')
  return new Set(Array.isArray(data) ? data : [])
}

export function visibleActivities(owner, rows) {
  if (!owner) return []
  try {
    const hidden = hiddenEntries(owner)
    return rows.filter(row => !hidden.has(entryKey(row)))
  } catch { return [] }
}

export function hideActivities(owner, items, rows) {
  if (!owner) return false
  try {
    const hidden = hiddenEntries(owner)
    if (rows) {
      const active = new Set(rows.map(entryKey))
      for (const key of hidden) if (!active.has(key)) hidden.delete(key)
    }
    for (const row of items) if (row.kind) hidden.add(entryKey(row))
    localStorage.setItem(hiddenKey(owner),JSON.stringify([...hidden]))
    return true
  } catch { return false }
}

// Totals contain counts only. They never retain a report, timestamp, URL or message.
function countScan(totals, scan) {
  totals.count++
  if (scan.level === 'High') totals.high++
  for (const {id} of scan.findings) totals.signs[id] = (totals.signs[id] || 0) + 1
  return totals
}
export function scanTotals(owner, scans) {
  const empty = { count:0, high:0, signs:{} }
  if (!owner) return empty
  try {
    const data = JSON.parse(localStorage.getItem(totalsKey(owner)))
    if (data && Number.isSafeInteger(data.count) && data.count >= scans.length &&
        Number.isSafeInteger(data.high) && data.high >= 0 && data.high <= data.count &&
        data.signs && typeof data.signs === 'object' &&
        Object.values(data.signs).every(n => Number.isSafeInteger(n) && n > 0 && n <= data.count)) {
      summarize('url',Object.keys(data.signs))
      return data
    }
  } catch { /* Seed older accounts from the reports still available. */ }
  return scans.reduce(countScan,empty)
}
export function warningCounts(totals) {
  return summarize('url',Object.keys(totals.signs)).findings.map(f => [f.title,totals.signs[f.id]])
}
function newReportId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('')
}
export function changeReports(owner, added, removed = []) {
  if (!owner) return false
  const { rows: scans, unreadable } = historyState(owner)
  if (unreadable) return false
  const totals = scanTotals(owner,scans)
  const previous = JSON.stringify(totals)
  const record = added && { ...added, reportId: newReportId() }
  if (record) countScan(totals, record)
  // Seed totals before removing reports on accounts created before this feature.
  try {
    localStorage.setItem(totalsKey(owner),JSON.stringify(totals))
  } catch { return false }
  const ids = new Set(removed.map(reportKey))
  const next = record ? [record, ...scans].slice(0, 6)
    : scans.filter(row => !ids.has(reportKey(row)))
  if (saveHistory(owner,next)) return true
  if (added) {
    try { localStorage.setItem(totalsKey(owner),previous) }
    catch { /* The caller will display the storage warning. */ }
  }
  return false
}

// Called while holding the account lock. Only the visibility change needs rollback.
// changeReports writes totals first and never deletes reports on a failed write.
export function removeHistory(owner, items, rows) {
  const learning = items.some(row => row.kind)
  const scans = items.filter(row => row.type)
  let before
  if (learning) {
    before = localStorage.getItem(hiddenKey(owner))
    if (!hideActivities(owner, items, rows)) return 'Could not update history.'
  }
  if (scans.length && !changeReports(owner, null, scans)) {
    if (learning) {
      try {
        if (before == null) localStorage.removeItem(hiddenKey(owner))
        else localStorage.setItem(hiddenKey(owner), before)
      } catch {
        return 'Academy entries were hidden. Scan reports remain. Retry clearing scans.'
      }
    }
    return 'Unable to clear scan history.'
  }
  return ''
}
