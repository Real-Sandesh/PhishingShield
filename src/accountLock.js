// Serialize local read/modify/write operations across tabs where Web Locks are available.
// Keep the transaction synchronous in older browsers.
export function withAccountLock(owner, work) {
  return navigator.locks?.request
    ? navigator.locks.request('phishingshield.data.' + owner, work)
    : work()
}
