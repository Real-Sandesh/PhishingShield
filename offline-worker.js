// The build supplies a version and a fixed list of public assets. Never cache API responses.
const assets = new Set(PUBLIC_FILES)
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll([...assets])))
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('ps-academy-') && key !== CACHE_NAME) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    if (url.pathname === '/' || /^\/academy(?:\/|$)/.test(url.pathname)) {
      event.respondWith(fetch(request).catch(() => caches.match('/index.html',{cacheName:CACHE_NAME,ignoreVary:true})))
    }
  } else if (!url.search && assets.has(url.pathname)) {
    event.respondWith(caches.match(request,{cacheName:CACHE_NAME,ignoreVary:true}).then(item => item || fetch(request)))
  }
})
