import { Link } from 'react-router-dom'
import { Languages, UserRound } from 'lucide-react'
import { tr } from './i18n'

export function Language({ language, choose }) {
  return (
    <label className="language">
      <Languages size={17} />
      <select aria-label={tr('Language')} value={language} onChange={(e) => choose(e.target.value)}>
        <option value="en">English</option>
        <option lang="ne" value="ne">
          नेपाली
        </option>
      </select>
    </label>
  )
}

export function AccountLink({ user, close }) {
  return (
    <Link to="/login" onClick={close} className="accountLink">
      <UserRound size={16} />
      {tr(user ? 'Profile' : 'Sign in')}
    </Link>
  )
}
