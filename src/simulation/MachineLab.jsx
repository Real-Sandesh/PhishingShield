import PracticeAccount from './PracticeAccount'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Play,
  Square,
  RotateCcw,
  Monitor,
  SlidersHorizontal,
  ClipboardPaste,
  Globe,
  ArrowUpRight,
  Database,
  CalendarDays,
  ShieldCheck,
  ShieldAlert,
  MousePointerClick,
  Copy,
  Check,
  BookOpen,
} from 'lucide-react'
import { tr, getLanguage } from '../i18n'
import { platforms, scenarios } from './scenarios'
import { advance, trainingAddress, transitions, eventLabels, participantActions } from './machines'

const channelName = (owner, id) => 'shield-training-' + (owner || 'guest') + '-' + id
const channelSupport = typeof BroadcastChannel !== 'undefined'

function Participant({ run, act, standalone = false }) {
  const step = run?.step
  const [draft, setDraft] = useState(null)
  const address = run ? trainingAddress(run) : ''
  const value = draft && draft.step === step ? draft.value : step === 'address' ? address : ''
  const matches = !!run && value.trim() === address
  function openAddress() {
    if (matches) act(step === 'waiting' ? 'typed' : 'open')
  }
  const terminal = run && !transitions[step]
  const scene = run && scenarios[run.scenario]
  const brand = run && platforms[run.platform].brand
  const result = {
    submitted: 'The simulation is complete.',
    stopped: 'Simulation stopped',
  }
  return (
    <section className="sim-box sim-window vm-screen" aria-label={tr('Training browser')}>
      <div className="sim-bar">
        <h2>
          <Monitor size={18} /> VM 2 · {tr('Training browser')}
        </h2>
        {run && !standalone && channelSupport && (
          <a
            className="inline"
            target="_blank"
            rel="noopener noreferrer"
            href={'/simulation#participant-' + run.id}
          >
            {tr('Pop out')} <ArrowUpRight size={16} />
          </a>
        )}
      </div>
      <div className="vm-toolbar">
        <div className="sim-address">
          <Globe size={16} />
          {run && (step === 'waiting' || step === 'address') ? (
            <input aria-label={tr('Training address')} placeholder={tr('Training address')}
              value={value} autoComplete="off" autoCapitalize="none" spellCheck={false}
              maxLength={96} onChange={e => setDraft({ step, value: e.target.value })}
              onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) openAddress() }} />
          ) : <bdi>{run ? address : tr('Training address')}</bdi>}
        </div>
        {(!run || ((step === 'waiting' || step === 'address') && !matches)) && (
          <button className="secondary" disabled={!run} onClick={() => step === 'waiting' ? act('paste') : setDraft(null)}>
            <ClipboardPaste size={16} />
            {tr('Paste')}
          </button>
        )}
        {matches && (step === 'waiting' || step === 'address') && (
          <button className="primary" onClick={openAddress}>
            {tr('Go')}
            <ArrowRight size={16} />
          </button>
        )}
      </div>
      {!run || step === 'waiting' || step === 'address' ? (
        <div className="sim-wait">
          <div className="sim-art" aria-hidden="true">
            <div>
              <Monitor size={48} />
              <MousePointerClick size={34} />
            </div>
          </div>
          <h3>
            {tr(
              !run
                ? 'Waiting for VM 1'
                : !matches
                  ? 'Training address ready'
                  : 'Ready to open',
            )}
          </h3>
          <p>
            {tr(
              !run
                ? 'Start a simulation in the control panel.'
                : !matches
                  ? 'Type or paste the exact address from VM 1.'
                  : 'Select Go to open the fictional page inside VM 2.',
            )}
          </p>
        </div>
      ) : terminal ? (
        <div className="sim-round" role="status">
          <h3 className={step === 'submitted' ? 'warn' : 'success'}>
            <ShieldCheck size={19} />
            {tr(result[step])}
          </h3>
          {step !== 'stopped' && (
            <>
              <p>
                {tr('A phishing page could steal your password. If you entered it on a real site, change it through the official app.')}
              </p>
              <strong>{tr('Warning signs')}</strong>
              <ul>
                {scene.flags.map((flag) => (
                  <li key={flag}>{tr(flag)}</li>
                ))}
              </ul>
              <Link className="inline" to="/academy/lessons/fake-websites">
                <BookOpen size={16} />
                {tr('Review lesson')}
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="sim-round vm-demo">
          <div className="vm-brand">
            <span className={'sim-icon ' + run.platform}>{brand[0]}</span>
            <strong>{brand}</strong>
            <small>{tr('Training only')}</small>
          </div>
          <p className="vm-notice">
            <ShieldAlert size={18} />
            {tr(scene.text)}
          </p>
          <PracticeAccount key={run.id} act={act} />
        </div>
      )}
    </section>
  )
}

export function ParticipantWindow({ owner, id }) {
  const [run, setRun] = useState(null)
  const port = useRef(null)
  useEffect(() => {
    if (!channelSupport) return
    const channel = new BroadcastChannel(channelName(owner, id))
    port.current = channel
    channel.onmessage = ({ data }) => {
      if (
        data?.type === 'state' &&
        data.run?.id === id &&
        Object.hasOwn(platforms, data.run.platform) &&
        Object.hasOwn(scenarios, data.run.scenario) &&
        Object.hasOwn(eventLabels, data.run.step)
      )
        setRun(data.run)
      if (data?.type === 'closed') setRun(null)
    }
    channel.postMessage({ type: 'ready' })
    return () => channel.close()
  }, [owner, id])
  return (
    <div className="sim">
      <h1>{tr('Simulation lab')}</h1>
      <Participant
        key={run?.id}
        standalone
        run={run}
        act={(action) => port.current?.postMessage({ type: 'action', action })}
      />
      <p>{tr('Keep VM 1 open in the same browser. Start a new round from that tab.')}</p>
    </div>
  )
}

function EventLog({ events }) {
  const locale = getLanguage()
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
  const clock = new Intl.DateTimeFormat(locale, {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  })
  return (
    <ol className="vm-log" aria-live="polite">
      {events.map(({ step, time }, index) => {
        const day = date.format(time)
        const newDay = !index || day !== date.format(events[index - 1].time)
        return (
          <li key={step}>
            {newDay && (
              <div className="vm-log-date">
                <CalendarDays size={13} aria-hidden="true" />{day}
              </div>
            )}
            <div className="vm-event">
              <time dateTime={new Date(time).toISOString()}>{clock.format(time)}</time>
              <span>{tr(eventLabels[step])}</span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function Receiver({ run }) {
  return (
    <section className="sim-box vm-receiver">
      <div className="sim-bar">
        <h2>
          <Database size={18} /> VM 1 · {tr('Simulated database')}
        </h2>
        <small>{tr('This round only')}</small>
      </div>
      <div className="vm-record">
        {run ? <EventLog events={run.events} /> : <small>{tr('Waiting for your first action.')}</small>}
        <div className="sim-compare" role="status">
          {run?.step === 'submitted' ? (
            <>
              <strong className="warn">{tr('Submission received')}</strong>
              <div>{tr('Email')} · <bdi>{run.emailMask}</bdi></div>
              <div>{tr('Password')} · <bdi>••••••••</bdi></div>
              <small>{tr('Only recognized email providers are shown. Both entries were discarded.')}</small>
            </>
          ) : (
            <>
              <strong>{tr('No sign-in submitted')}</strong>
              <small>{tr('Only the simulated submission creates a demo record.')}</small>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

export default function MachineLab({ owner }) {
  const [platform, platformChange] = useState('facebook')
  const [scenario, scenarioChange] = useState('verify')
  const [run, setRun] = useState(null)
  const [copied, copy] = useState(false)
  const port = useRef(null)
  const current = useRef(null)
  const id = run?.id
  const active = Boolean(transitions[run?.step])
  function act(action) {
    const now = Date.now()
    setRun((r) => advance(r, action, now))
  }
  useEffect(() => {
    if (!channelSupport || !id) return
    const channel = new BroadcastChannel(channelName(owner, id))
    port.current = channel
    channel.onmessage = ({ data }) => {
      if (data?.type === 'ready' && current.current?.id === id) channel.postMessage({ type: 'state', run: current.current })
      if (
        data?.type === 'action' &&
        participantActions.includes(data.action)
      ) {
        const now = Date.now()
        setRun((r) => (r?.id === id ? advance(r, data.action, now) : r))
      }
    }
    return () => {
      channel.postMessage({ type: 'closed' })
      channel.close()
      port.current = null
    }
  }, [owner, id])
  useEffect(() => {
    current.current = run
    port.current?.postMessage({ type: 'state', run })
  }, [run])
  function begin() {
    const id = crypto.randomUUID()
    copy(false)
    setRun({ id, platform, scenario, step: 'waiting', events: [{ step: 'waiting', time: Date.now() }] })
  }
  useEffect(()=>{
    if(!id)return
    const timeout=setTimeout(()=>setRun(null), 30*60*1000)
    const expire=()=>setRun(null)
    window.addEventListener('pagehide',expire)
    return ()=>{clearTimeout(timeout);window.removeEventListener('pagehide',expire)}
  },[id])
  function reset() {
    setRun(null)
    copy(false)
  }
  return (
    <>
      <div className="sim-grid">
        <section className="sim-box sim-setup vm-setup">
          <h2>
            <SlidersHorizontal size={18} /> VM 1 · {tr('Control panel')}
          </h2>
          <label>
            {tr('Platform')}
            <select
              value={platform}
              disabled={active}
              onChange={(e) => {
                reset()
                platformChange(e.target.value)
              }}
            >
              {Object.entries(platforms).map(([id, p]) => (
                <option key={id} value={id}>
                  {p.service} · {p.brand}
                </option>
              ))}
            </select>
          </label>
          <label>
            {tr('Scenario')}
            <select
              value={scenario}
              disabled={active}
              onChange={(e) => {
                reset()
                scenarioChange(e.target.value)
              }}
            >
              {Object.entries(scenarios)
                .filter(([, s]) => !s.routine)
                .map(([key, s]) => (
                  <option key={key} value={key}>
                    {tr(s.label)}
                  </option>
                ))}
            </select>
          </label>
          {active ? (
            <div className="vm-link">
              <bdi>{trainingAddress(run)}</bdi>
              <button
                className="inline"
                disabled={run.step !== 'waiting'}
                onClick={() => {
                  copy(true)
                  act('paste')
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {tr(run.step === 'waiting' ? 'Copy to VM 2' : 'Sent to VM 2')}
              </button>
            </div>
          ) : (
            <p>{tr('Create a local training address, then open it in VM 2.')}</p>
          )}
          <div className="sim-controls">
            {active ? (
              <button className="secondary" onClick={() => act('stop')}>
                <Square size={15} />
                {tr('Stop')}
              </button>
            ) : (
              <button className="primary" onClick={begin}>
                <Play size={15} />
                {tr(run ? 'Play again' : 'Start simulation')}
              </button>
            )}
            <button
              className="secondary"
              aria-label={tr('Reset simulation')}
              title={tr('Reset simulation')}
              disabled={!run}
              onClick={reset}
            >
              <RotateCcw size={17} />
            </button>
          </div>
        </section>
        <Participant key={run?.id} run={run} act={act} />
      </div>
      <Receiver run={run} />
      <p className="sim-safe">
        <ShieldCheck size={16} />
        {tr('Two simulated machines in your browser. Only fictional accounts are used.')}
      </p>
    </>
  )
}
