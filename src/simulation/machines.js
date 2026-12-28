// The participant can only send one of these actions. No form values cross the channel.
export const transitions = {
  waiting: { paste: 'address', stop: 'stopped' },
  address: { open: 'page', stop: 'stopped' },
  page: { stop: 'stopped' },
}
export const eventLabels = {
  waiting: 'Training address created',
  address: 'VM 2 entered the address',
  page: 'VM 2 opened the training page',
  customized: 'Practice account selected',
  submitted: 'Demo sign-in submitted',
  stopped: 'Simulation stopped',
}
// Only fixed display choices can cross tabs, never a user-supplied domain.
const providers = {
  practice: '',
  gmail: '@gmail.com',
  yahoo: '@yahoo.com',
  outlook: '@outlook.com',
  hotmail: '@hotmail.com',
  icloud: '@icloud.com',
}
export function practiceAction(text) {
  const address = text.trim().toLowerCase()
  return Object.keys(providers).find(key =>
    key !== 'practice' && address.endsWith(providers[key])
  ) || 'practice'
}
export const participantActions = ['paste', 'typed', 'open', ...Object.keys(providers)]

export function advance(run, action, time) {
  if (!run || typeof action !== 'string') return run
  if (run.step === 'waiting' && action === 'typed')
    return advance(advance(run, 'paste', time), 'open', time)
  if (run.step === 'page' && Object.hasOwn(providers, action))
    return {
      ...run, step: 'submitted', emailMask: '.......' + providers[action],
      events: [...run.events, { step: 'customized', time }, { step: 'submitted', time }],
    }
  const options = transitions[run.step]
  if (!options || !Object.hasOwn(options, action)) return run
  const step = options[action]
  return { ...run, step, events: [...run.events, { step, time }] }
}
export const trainingAddress = (run) => 'training.test/' + run.platform + '/' + run.id.slice(0, 6)
