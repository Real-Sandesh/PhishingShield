import { mailbox } from './accountInput.js'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const accountFile = fileURLToPath(new URL('./data/accounts.sqlite', import.meta.url))
const derive = promisify(scrypt)
const hash = (password, salt) =>
  derive(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 })
const profile =
  `provider, CASE WHEN provider='local' THEN name END AS username,
   COALESCE(display_name,name) AS name, bio, email, created_at AS createdAt,
   last_login AS lastLogin, login_count AS loginCount`

export function openAccounts(path = accountFile) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(path, { timeout: 3000 })
  db.exec('PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON')
  db.exec(`CREATE TABLE IF NOT EXISTS accounts (
   provider TEXT NOT NULL CHECK(provider IN ('google','local')),
   subject TEXT NOT NULL,
   name TEXT NOT NULL,
   email TEXT,
   salt BLOB,
   password_hash BLOB,
   created_at INTEGER NOT NULL,
   last_login INTEGER NOT NULL,
   login_count INTEGER NOT NULL DEFAULT 1,
   PRIMARY KEY(provider,subject)
 ) STRICT`)
  const fields = db.prepare('PRAGMA table_info(accounts)').all()
  if (!fields.some((f) => f.name === 'display_name'))
    db.exec('ALTER TABLE accounts ADD COLUMN display_name TEXT')
  if (!fields.some((f) => f.name === 'bio'))
    db.exec("ALTER TABLE accounts ADD COLUMN bio TEXT NOT NULL DEFAULT ''")
  // Existing local accounts have NULL email. Keep their original subject and history.
  db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS local_account_email
    ON accounts(email COLLATE NOCASE) WHERE provider='local' AND email IS NOT NULL`)
  // Preserve both profiles if an old installation already has duplicates.
  // Serialize the check and write across SQLite connections.
  if (!fields.some(f => f.name === 'mailbox'))
    db.exec('ALTER TABLE accounts ADD COLUMN mailbox TEXT')
  const fill = db.prepare('UPDATE accounts SET mailbox=? WHERE provider=? AND subject=? AND email=?')
  for (const row of db.prepare('SELECT provider, subject, email FROM accounts WHERE email IS NOT NULL AND mailbox IS NULL').all())
    fill.run(mailbox(row.email), row.provider, row.subject, row.email)
  db.exec('CREATE INDEX IF NOT EXISTS account_mailbox ON accounts(mailbox)')
  const claimed = db.prepare('SELECT 1 FROM accounts WHERE mailbox=?')
  const previous = db.prepare("SELECT mailbox FROM accounts WHERE provider='google' AND subject=?")
  function claim(email, googleId, write) {
    const key = mailbox(email)
    db.exec('BEGIN IMMEDIATE')
    try {
      const unchanged = googleId && previous.get(googleId)?.mailbox === key
      const result = unchanged || !claimed.get(key) ? write(key) : null
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
  const emailOwner = db.prepare("SELECT subject FROM accounts WHERE provider='local' AND email=? COLLATE NOCASE")
  const update = db.prepare(
    `UPDATE accounts SET display_name=?,bio=? WHERE provider=? AND subject=? RETURNING ${profile}`,
  )
  const fetchProfile = db.prepare(`SELECT ${profile} FROM accounts WHERE provider=? AND subject=?`)
  const google = db.prepare(`INSERT INTO accounts(provider,subject,name,email,mailbox,created_at,last_login)
 VALUES ('google',?,?,?,?,?,?)
 ON CONFLICT(provider,subject) DO UPDATE SET name=excluded.name,email=excluded.email,mailbox=excluded.mailbox,
 last_login=excluded.last_login,login_count=login_count+1 RETURNING ${profile}`)
  const register =
    db.prepare(`INSERT INTO accounts(provider,subject,name,email,mailbox,salt,password_hash,created_at,last_login)
 VALUES ('local',?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING ${profile}`)
  const credentials = db.prepare(
    "SELECT salt,password_hash FROM accounts WHERE provider='local' AND subject=?",
  )
  const login = db.prepare(`UPDATE accounts SET last_login=?,login_count=login_count+1
 WHERE provider='local' AND subject=? AND password_hash=? RETURNING ${profile}`)
  const reset = db.prepare("UPDATE accounts SET salt=?,password_hash=? WHERE provider='local' AND subject=? AND email=? COLLATE NOCASE AND password_hash=?")
  return {
    taken(username, email) {
      return Boolean(claimed.get(mailbox(email)) || credentials.get(username.toLowerCase()))
    },
    async resetPassword(id, email, password) {
      const record = credentials.get(id)
      if (!record) return false
      const salt = randomBytes(16)
      const key = await hash(password, salt)
      return reset.run(salt, key, id, email, record.password_hash).changes === 1
    },
    google({ sub, name, email }) {
      const now = Date.now()
      return claim(email, sub, key => google.get(sub, name || email, email, key, now, now))
    },
    profile({ provider, id }) {
      return fetchProfile.get(provider, id)
    },
    update({ provider, id }, name, bio) {
      return update.get(name, bio, provider, id)
    },
    recoveryAccount(email) {
      const rows = db.prepare("SELECT subject, email FROM accounts WHERE mailbox=? AND provider='local' LIMIT 2")
        .all(mailbox(email))
      return rows.length === 1 ? rows[0] : null
    },
    localUsername(email) {
      return emailOwner.get(email)?.subject
    },
    async local(action, username, password, email) {
      const id = username.toLowerCase()
      const record = credentials.get(id)
      const salt = record?.salt ?? randomBytes(16)
      const key = await hash(password, salt)
      const now = Date.now()
      if (action === 'register') return claim(email, null, address =>
        register.get(id, username, email, address, salt, key, now, now))
      if (!record || !timingSafeEqual(key, record.password_hash)) return null
      return login.get(now, id, record.password_hash)
    },
    close() {
      db.close()
    },
  }
}
