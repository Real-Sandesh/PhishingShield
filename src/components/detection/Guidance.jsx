import { ArrowUpRight, ChevronDown, Globe2, Highlighter, LifeBuoy } from 'lucide-react'
import { tr } from '../../i18n'

const phrases = {
  urgent: /\b(?:urgent(?:ly)?|immediately|act now|right now|limited time|final (?:notice|warning)|today only|suspend(?:ed)?|blocked|locked|expire[sd]?|within \d+ (?:hours?|hrs?|minutes?|mins?)|asap|verify now)\b|तुरुन्त/gi,
  secrets: /\b(?:password|otp|pin|credentials|login details|security code|one[- ]time (?:password|code)|passcode|card number|cvv)\b/gi,
  payment: /\b(?:gift\s*cards?|pay|send (?:money|funds|cash)|transfer (?:money|funds)|payment|fee|wire transfer)\b/gi,
  greeting: /dear (?:valued )?(?:customer|user|member|client|sir|madam|account holder)/gi,
  wallet: /wallet|esewa|khalti|kyc|वालेट/gi,
  reply: /\b(?:details|information|info|name|address|dob|date of birth|number|otp|pin|password|citizenship|id|passport|email|photo)\b/gi,
  bank: /bank|debit card|बैंक/gi,
  delivery: /deliver\w*|parcel|courier|shipment|package|डेलिभरी/gi,
  scholarship: /scholarship|student grant|छात्रवृत्ति/gi,
  job: /job|hiring|vacanc\w*|work from home|part.time|earn (?:rs|npr)|रोजगार/gi,
  hidden: /[\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/gu,
  replyTo: /reply-to:[^\n]+/gi,
  sender: /from:[^\n]+/gi,
}
function Message({ text, findings }) {
  const matches = findings.flatMap(({ id }) =>
    phrases[id] ? Array.from(text.matchAll(phrases[id])) : [])
  // Keep URLs inert, including the defanged forms accepted by the scanner.
  if (findings.some(({id}) => !(id in phrases))) {
    matches.push(...text.matchAll(/h(?:tt|xx)ps?:\/\/[^\s<>"']+|(?<![@\w.-])(?:[\p{L}\d-]+(?:\.|\[\.\]))+[\p{L}]{2,}(?:[/?#][^\s<>"']*)?/giu))
  }
  const parts = []
  let end = 0
  for (const match of matches.sort((a,b) => a.index-b.index)) {
    if (match.index < end) continue
    parts.push(text.slice(end,match.index), <mark key={match.index}>{/^\p{Cf}$/u.test(match[0]) ? tr('[Hidden character]') : match[0]}</mark>)
    end = match.index + match[0].length
  }
  if (!end) return null
  return <details>
    <summary>
      <Highlighter size={18} aria-hidden="true" />
      {tr('Highlighted warning signs')}
      <ChevronDown size={18} aria-hidden="true" />
    </summary>
    <p className="markedMessage" dir="auto">{parts}{text.slice(end)}</p>
  </details>
}

function AddressGuide({ parsed, findings }) {
  const short = findings.find(finding => finding.id === 'short')
  const hint = short?.detail || (parsed.subdomain
    ? 'The prefix is a subdomain. Check the bold domain independently.'
    : 'Check the host against an address you already trust.')

  return (
    <div className="addressGuide">
      <h3><Globe2 size={18} aria-hidden="true" />{tr('Read the address')}</h3>
      <div className="addressLine">
        <bdi dir="ltr">
          {parsed.subdomain && parsed.subdomain + '.'}<strong>{parsed.domain || parsed.host}</strong>
        </bdi>
        {short && <span>{tr('URL shortener')}</span>}
      </div>
      <p>{tr(hint)}</p>
    </div>
  )
}

export default function Guidance({ result }) {
  const { parsed, message, findings } = result
  return <section className="guidance">
    {parsed && <AddressGuide parsed={parsed} findings={findings} />}
    {message && <Message text={message} findings={findings} />}
    <details>
      <summary>
        <LifeBuoy size={18} aria-hidden="true" />
        {tr('I already clicked a link')}
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <ul>
        <li>{tr('Close the page. Use the official app or a known address to check your account.')}</li>
        <li>{tr('Shared a password? Change it from a trusted device wherever you reused it and enable two-step verification.')}</li>
        <li>{tr('Shared a code or sent money? Contact your bank or wallet provider immediately using a verified number.')}</li>
        <li>{tr('Downloaded a file? Do not open it. Update your security software and run a scan.')}</li>
      </ul>
      <a href="https://cyberbureau.nepalpolice.gov.np/report-cyber-crime/" rel="noreferrer" target="_blank">
        {tr('Report to Nepal Police Cyber Bureau')} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </details>
  </section>
}
