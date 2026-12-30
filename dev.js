import { createServer } from 'vite'
import { createApi } from './server/index.js'
import { once } from 'node:events'

const address = 'http://localhost:5174/'
const api = createApi()

async function alreadyRunning() {
  try {
    const options = { redirect: 'error', signal: AbortSignal.timeout(2500) }
    const [page, session] = await Promise.all([
      fetch(address, options),
      fetch(address + 'api/auth/session', options),
    ])
    const html = await page.text()
    return page.ok && html.includes('<title>PhishingShield') && html.includes('/@vite/client') &&
      session.ok && typeof (await session.json()).configured === 'boolean'
  } catch {
    return false
  }
}

try {
  api.listen(8791, '127.0.0.1')
  await once(api, 'listening')
  const web = await createServer({ server: { port: 5174, strictPort: true } })
  // Vite replaces the HTTP server on config changes. Keep the API alive across restarts.
  process.once('SIGTERM', () => {
    api.close()
    void web.close()
  })
  try {
    await web.listen()
    web.printUrls()
  } catch (error) {
    await web.close()
    throw error
  }
} catch (error) {
  api.close()
  if (error.code === 'EADDRINUSE' && error.port === 8791 && await alreadyRunning()) {
    console.log('PhishingShield is already running.\n  Local: ' + address)
  } else if (error.code === 'EADDRINUSE' || /Port 5174 is already in use/.test(error.message)) {
    console.error('Port ' + (error.port || 5174) + ' is busy. Stop the conflicting server and run npm run dev again.')
    process.exitCode = 1
  } else {
    throw error
  }
}
