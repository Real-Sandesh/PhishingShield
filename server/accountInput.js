// A username never contains @, so the two sign-in identifiers are unambiguous.
export const validUsername = name => typeof name === 'string' && /^[a-zA-Z0-9_]{3,32}$/.test(name)

export function normalizeEmail(value) {
  if (typeof value !== 'string') return ''
  const email = value.trim().toLowerCase()
  const [local, domain, extra] = email.split('@')
  if (extra !== undefined || !local || !domain || email.length > 254 || local.length > 64 ||
      !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) ||
      local.startsWith('.') || local.endsWith('.') || local.includes('..') ||
      !domain.includes('.') || !domain.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)))
    return ''
  return email
}

// Only consumer Gmail treats dots and plus tags as aliases. Use this key
// for duplicate checks, never for routing password resets or signing in.
export function mailbox(email) {
  const address = email.trim().toLowerCase()
  const [local, domain] = address.split('@')
  return domain === 'gmail.com' || domain === 'googlemail.com'
    ? local.split('+')[0].replaceAll('.', '') + '@gmail.com'
    : address
}

export function validNewPassword(password) {
  return typeof password === 'string' && password.length <= 128 && [...password].length >= 15
}

export function accountInput(action, body) {
  const { username, email, password } = body ?? {}
  const register = action === 'register'
  const identifier = typeof username === 'string' ? username.trim() : ''
  const name = validUsername(identifier) ? identifier : ''
  const address = normalizeEmail(register ? email : identifier)
  // Apply the current minimum at registration. Existing cloud credentials used UTF-16 length.
  if ((register ? !name || !address : !name && !address) ||
      typeof password !== 'string' || password.length < 15 || password.length > 128 ||
      (register && !validNewPassword(password)))
    return null
  return { username: name, email: address, password }
}
