import { readHistory, saveHistory } from './components/detection/history.js'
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

export function hideActivities(owner, items) {
  if (!owner) return false
  try {
    const hidden = hiddenEntries(owner)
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
export function changeReports(owner, added, removed = []) {
  if (!owner) return false
  const scans = readHistory(owner)
  const totals = scanTotals(owner,scans)
  const previous = JSON.stringify(totals)
  if (added) countScan(totals,added)
  // Seed totals before removing reports on accounts created before this feature.
  try {
    localStorage.setItem(totalsKey(owner),JSON.stringify(totals))
  } catch { return false }
  const times = new Set(removed.map(row=>row.time))
  const next = added ? [added,...scans].slice(0,6) : scans.filter(row=>!times.has(row.time))
  if (saveHistory(owner,next)) return true
  if (added) {
    try { localStorage.setItem(totalsKey(owner),previous) }
    catch { /* The caller will display the storage warning. */ }
  }
  return false
}
