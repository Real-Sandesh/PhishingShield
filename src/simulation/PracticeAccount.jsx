import { useRef, useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { tr } from '../i18n'
import { practiceAction } from './machines'

export default function PracticeAccount({ act }) {
  const [emailReady, setEmailReady] = useState(false)
  const [passwordReady, setPasswordReady] = useState(false)
  const ready = emailReady && passwordReady

  const [visible, setVisible] = useState(false)
  const fields = useRef(null)
  // Discard the local exercise text before dispatching a scripted event.
  function finish() {
    const inputs = fields.current.querySelectorAll('input')
    if (Array.from(inputs).some(input => input.validity.valueMissing)) return
    const action = practiceAction(inputs[0].value)
    for (const input of inputs) input.value = ''
    setEmailReady(false)
    setPasswordReady(false)
    act(action)
  }
  const Icon = visible ? EyeOff : Eye
  return (
    <>
      <div ref={fields} className="vm-fields" onKeyDown={e => {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !e.nativeEvent.isComposing) finish()
      }}>
        <label>
          {tr('Email')}
          <input
            autoComplete="off" autoCapitalize="none" spellCheck={false}
            placeholder="student@example.com" aria-describedby="practice-note"
            required
            onInput={e => setEmailReady(e.currentTarget.validity.valid)}
          />
        </label>
        <div className="vm-password">
          <label>
            {tr('Password')}
            <input
              type={visible ? 'text' : 'password'} autoComplete="new-password"
              autoCapitalize="none" spellCheck={false} aria-describedby="practice-note"
              placeholder="••••••••" required
              onInput={e => setPasswordReady(e.currentTarget.validity.valid)}
            />
          </label>
          <button type="button" className="icon-button"
            aria-label={tr(visible ? 'Hide password' : 'Show password')}
            onClick={() => setVisible(value => !value)}>
            <Icon size={18} />
          </button>
        </div>
        <small id="practice-note">{tr('Use made-up details only. This exercise discards both entries.')}</small>
      </div>
      <div className="sim-choices">
        <button type="button" className="primary" disabled={!ready} onClick={finish}>
          {tr('Submit')}<ArrowRight size={16} />
        </button>
      </div>
    </>
  )
}
