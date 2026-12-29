export const historyKey = (owner) => owner && 'phishingshield.detection.v1.' + owner
export function privateDefault() {
  try {
    return localStorage.getItem('phishingshield.private') === 'true'
  } catch {
    return true
  }
}

export const hiddenKey = owner => owner && 'phishingshield.hidden.v1.' + owner
export const totalsKey = owner => owner && 'phishingshield.totals.v1.' + owner
