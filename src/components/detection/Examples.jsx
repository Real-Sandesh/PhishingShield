import { tr } from '../../i18n'
import { useState, useMemo } from 'react'
import {
  ChevronRight,
  ShieldAlert,
  Landmark,
  CreditCard,
  Globe2,
  Unlink2,
  Route,
  Mail,
  Gift,
  AtSign,
  Wallet,
  Package,
  BriefcaseBusiness,
  History,
  FlaskConical,
} from 'lucide-react'
import { modes } from './modes'
import { analyze } from './analysisEngine'
import RecentAnalyses from './RecentAnalyses'

// Keep the mock and reference addresses together without trimming the batch library.
const featured = [
  ['Mock sign-in', ShieldAlert],
  ['PayPal', CreditCard],
  ['URL shortener', Unlink2],
  ['Nepal Rastra Bank', Landmark],
  ['Redirect parameter', Route],
]

function Address({ parsed }) {
  const { host, domain, href } = parsed
  const { pathname, search } = new URL(href)
  const prefix = host.slice(0, host.length - domain.length)
  return (
    <bdi className="preview" dir="ltr">
      {prefix}<strong>{domain}</strong>{pathname}{search}
    </bdi>
  )
}

const icons = {
  email: [Mail, Gift, AtSign],
  sms: [Wallet, Package, BriefcaseBusiness],
}
export default function Examples({ type, choose, history, show, isPrivate }) {
  const [view, setView] = useState('')
  const samples = useMemo(
    () => {
      if (view !== 'examples') return []
      const library = modes[type].samples
      const items = type === 'url'
        ? featured
        : Object.keys(library).slice(0, 3).map((name, i) => [name, icons[type]?.[i] ?? Globe2])
      return items.map(([name, Icon]) => ({
        name, Icon, text: library[name], result: analyze(type, library[name]),
      }))
    },
    [type, view],
  )
  const saved = view === 'recent' && !isPrivate
  const examples = view === 'examples'
  return (
    <section className="samples">
      <div className="library">
        <button
          type="button"
          aria-expanded={examples}
          onClick={() => setView(examples ? '' : 'examples')}
        >
          <FlaskConical size={16} />
          {tr('Try an example')}
        </button>
        {!isPrivate && history.length > 0 && (
          <button type="button" aria-expanded={saved} onClick={() => setView(saved ? '' : 'recent')}>
            <History size={16} />
            {tr('Recent scans')}
          </button>
        )}
      </div>
      {(examples || saved) && (
        <>
          {saved ? (
            <RecentAnalyses history={history.slice(0, 3)} show={show} />
          ) : (
            <div className="examples" data-type={type}>
              {type === 'url' && (
                <p className="sampleHint">
                  {tr('Choosing a URL fills the scanner. No site opens. The .test addresses are fictional.')}
                </p>
              )}
              {samples.map(({ name, text, result, Icon }) => (
                <button
                  key={name}
                  type="button"
                  title={type === 'url' ? text : undefined}
                  onClick={() => {
                    choose(text)
                    setView('')
                  }}
                >
                  <span className="sample-icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="sample-name">{tr(name)}</span>
                  {type === 'url' ? <Address parsed={result.parsed} /> : <span className="preview">{text}</span>}
                  <span className={'risk ' + result.level}>
                    {tr(result.level)} {tr('risk')}
                  </span>
                  {type !== 'url' && <ChevronRight size={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
