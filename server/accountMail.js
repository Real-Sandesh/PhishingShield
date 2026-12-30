import { randomInt, createHash, timingSafeEqual } from 'node:crypto'

export function localMailer() {
  const { RESEND_API_KEY: key, AUTH_EMAIL_FROM: from } = process.env
  if (!key || !from) return null
  return async ({ email, code, purpose }) => {
    const action = purpose === 'register' ? 'confirm your email' : 'reset your password'
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from, to: [email], subject: 'PhishingShield verification code',
        text: 'Use ' + code + ' to ' + action + ' on PhishingShield. It expires in 10 minutes. ' +
          'Never share this code. If you did not request it, ignore this email.',
      }),
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    })
    if (!response.ok) throw Error('Mail unavailable')
  }
}

const digest = code => createHash('sha256').update(code).digest()

// Challenges live only in this API process. Consume before any async write.
export function challenges(send) {
  const entries = new Map()
  return {
    async issue(email, purpose, owner) {
      const key = purpose + ':' + email
      const now = Date.now()
      for (const [id, item] of entries) if (item.expires <= now) entries.delete(id)
      if (entries.get(key)?.sent > now - 60000) return
      if (entries.size >= 2048) throw Error('Busy')
      const code = String(randomInt(100000000)).padStart(8, '0')
      const item = { owner, hash: digest(code), sent: now, expires: now + 600000, attempts: 5 }
      entries.set(key, item)
      try {
        await send({ email, code, purpose })
      } catch (error) {
        if (entries.get(key) === item) entries.delete(key)
        throw error
      }
    },
    revoke(email, purpose) {
      entries.delete(purpose + ':' + email)
    },
    consume(email, purpose, owner, code) {
      const key = purpose + ':' + email
      const item = entries.get(key)
      if (!item || item.expires <= Date.now() || item.owner !== owner) return false
      if (--item.attempts <= 0) entries.delete(key)
      if (typeof code !== 'string' || !/^\d{8}$/.test(code) || !timingSafeEqual(item.hash, digest(code)))
        return false
      entries.delete(key)
      return true
    },
  }
}
