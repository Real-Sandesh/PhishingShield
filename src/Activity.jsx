import { totalsKey } from './components/detection/storage'
import { withAccountLock } from './accountLock'
import { removeHistory, visibleActivities, scanTotals, warningCounts } from './activityHistory'
import SyncPanel from './academy/SyncPanel'
import { Insights } from './academy/Insights'
import { getLanguage, tr } from './i18n'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  CircleUserRound,
  FlaskConical,
  ShieldAlert,
  Clock3,
  MessagesSquare,
  RotateCcw,
  SearchX,
  Award,
  Trophy,
  BookOpen,
  Target,
  Trash2,
  Ellipsis,
  ShieldCheck,
  GraduationCap,
  ScanLine,
  Download,
  LockKeyhole,
  Palette,
} from 'lucide-react'
import { catalog, findItem, lessonQuiz, relatedLesson, names, summarize, total, loadProgress } from './academy/progress'
import { historyState, reportKey, readHistory, saveHistory } from './components/detection/history'
import { labels } from './components/detection/riskSummary'
import RiskResults from './components/detection/RiskResults'

const date = (time) =>
  new Date(time).toLocaleString(getLanguage(), { dateStyle: 'medium', timeStyle: 'short' })
function describe(r) {
  return r.type ? tr(labels[r.type]) + ' ' + tr('scan') : findItem(r.kind, r.id).title
}
function outcome(r) {
  if (r.kind === 'lessons' && lessonQuiz(r.id)) return tr('Lesson read')
  if (r.answers) return tr('In progress') + ' · ' + r.answers.length + '/' + r.max
  return r.type
    ? tr(r.level + ' risk') + ' · ' + r.score + '/100'
    : r.max
      ? r.score + '/' + r.max
      : 'Completed'
}
function combined(rows, scans) {
  return [...rows, ...scans].sort((a, b) => b.time - a.time)
}
function ActivityRow({ item }) {
  const Icon = item.type
    ? ScanLine
    : item.kind === 'lessons'
      ? BookOpen
      : item.kind === 'quizzes'
        ? GraduationCap
        : Target
  const contents = (
    <>
      <Icon size={21} />
      <span>
        {tr(describe(item))}
        <small>
          {tr(item.type ? 'Local report' : names[item.kind])} · {date(item.time)}
        </small>
      </span>
      <span className={item.level ? 'risk ' + item.level : 'resultText'}>{tr(outcome(item))}</span>
    </>
  )
  const to = item.type ? '/history?report=' + reportKey(item) : '/academy/' + item.kind + '/' + item.id
  return (
    <div className="activityRow">
      <Link to={to}>{contents}</Link>
    </div>
  )
}
function RowActions({ item, remove, show }) {
  const [open, setOpen] = useState(false)
  const label = tr(describe(item))
  return (
    <div
      className="rowActions"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.currentTarget.querySelector('button').focus()
          setOpen(false)
        }
      }}
    >
      <button
        className="icon-button"
        aria-expanded={open}
        aria-label={tr('Actions for') + ' ' + label}
        onClick={() => setOpen(!open)}
      >
        <Ellipsis size={18} />
      </button>
      {open && (
        <div>
          {item.type ? (
            <button onClick={() => show(item)}>{tr('View report')}</button>
          ) : (
            <Link to={'/academy/' + item.kind + '/' + item.id}>{tr('Open activity')}</Link>
          )}
          <button
            className="error"
            aria-label={tr('Delete') + ' ' + label}
            onClick={() => {
              setOpen(false)
              remove([item])
            }}
          >
            {tr('Delete')}
          </button>
        </div>
      )}
    </div>
  )
}
function Records({ items, show, remove }) {
  return (
    <table className="records">
      <thead>
        <tr>
          <th>{tr('Activity')}</th>
          <th>{tr('Result')}</th>
          <th>{tr('Date')}</th>
          <th>
            <span className="sr-only">{tr('Actions')}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, i) => (
          <tr key={item.time + '-' + i}>
            <td>
              {item.type ? (
                <button className="history-item" onClick={() => show(item)}>
                  {tr(describe(item))}
                </button>
              ) : (
                <Link to={'/academy/' + item.kind + '/' + item.id}>{tr(describe(item))}</Link>
              )}
              <small>
                {tr(item.type ? item.findings[0]?.title || 'No indicators' : names[item.kind])}
              </small>
            </td>
            <td className={item.level || ''}>{tr(outcome(item))}</td>
            <td>{date(item.time)}</td>
            <td>
              <RowActions item={item} show={show} remove={remove} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
function ActivityIllustration() {
  return (
    <svg className="activityIllustration" viewBox="0 0 80 72" width="80" height="72" fill="none" aria-hidden="true">
      <circle cx="39" cy="36" r="33" fill="currentColor" opacity=".07" />
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="14" y="17" width="36" height="44" rx="5" transform="rotate(-12 14 17)"
          fill="var(--tint)" strokeOpacity=".45" />
        <rect x="25" y="11" width="36" height="46" rx="5" fill="var(--inset)" />
        <path d="M33 22h19M33 30h12M33 38h8" strokeOpacity=".65" />
        <circle cx="56" cy="49" r="13" fill="var(--accent)" />
        <path d="M56 42v7l5 3" stroke="var(--panel)" />
        <path d="M68 18l3-3m-1 10h4M8 44h4m-2-2v4" strokeOpacity=".6" />
      </g>
    </svg>
  )
}

function ActivityPlaceholder({ title, description, filtered = false, children }) {
  return (
    <div className="activityPlaceholder">
      {filtered ? <SearchX size={38} aria-hidden="true" /> : <ActivityIllustration />}
      <div className="activityCopy">
        <strong>{tr(title)}</strong>
        <p>{tr(description)}</p>
      </div>
      <div className="activityChoices">
        {children || (
          <>
            <Link className="primary" to="/scanner">
              <ScanLine size={17} aria-hidden="true" />{tr('Scan a link')}
            </Link>
            <Link className="secondary" to="/academy/lessons">
              <BookOpen size={17} aria-hidden="true" />{tr('Start a lesson')}
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

const activityHint = 'Your local scans and Academy activity will appear here.'

function SignInNotice() {
  return (
    <section className="panel">
      <LockKeyhole aria-hidden="true" />
      <p>{tr('Sign in to save scan history and Academy progress in this browser. Guest activity isn’t saved.')}</p>
      <Link className="inline" to="/login">{tr('Sign in')} <ArrowRight size={16} /></Link>
    </section>
  )
}
function AcademyArt() {
  return (
    <svg className="academyArt" viewBox="0 0 144 96" width="144" height="96" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="academyCrest" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--crest-start)" />
          <stop offset="1" stopColor="var(--crest-end)" />
        </linearGradient>
      </defs>
      <ellipse cx="72" cy="84" rx="58" ry="6" fill="currentColor" opacity=".13" />
      <circle cx="72" cy="46" r="42" fill="currentColor" opacity=".09" />
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 43q32-6 59 10 27-16 59-10v37q-30-3-59 7-29-10-59-7Z" fill="var(--book-cover)" />
        <path d="M17 39q30-4 55 12 25-16 55-12v36q-29-1-55 9-26-10-55-9Z" fill="var(--book-edge)" />
        <path d="M22 32q27 0 50 17 23-17 50-17v38q-27 0-50 13-23-13-50-13Z" fill="var(--book-page)" />
        <path d="M72 57v24m-41-36q12 1 23 7m-23 1q12 1 23 7m-23 1 13 3m69-19q-12 1-23 7m23 1q-12 1-23 7m23 1-13 3" opacity=".68" />
        <path d="M103 70l11-2v14l-5-3-6 5Z" stroke="none" fill="var(--bookmark)" />
        <path d="M72 6q11 7 23 9v13q0 19-23 30-23-11-23-30V15q12-2 23-9Z" fill="url(#academyCrest)" stroke="var(--book-page)" strokeWidth="3" />
        <path d="M72 10v43Q53 43 53 28V18q10-2 19-8Z" stroke="none" fill="white" opacity=".13" />
        <path d="m62 30 7 7 13-14" stroke="#fff" strokeWidth="4" />
        <path d="M21 12v12m-6-6h12m94-8v8m-4-4h8m11 40v8m-4-4h8" />
      </g>
      <circle cx="107" cy="23" r="3" fill="var(--bookmark)" />
      <circle cx="35" cy="9" r="2" fill="currentColor" />
    </svg>
  )
}

const categoryIcons = { lessons: BookOpen, quizzes: GraduationCap, scenarios: MessagesSquare }

function LearningOverview({ target, done, counts, percent }) {
  const lesson = target?.kind === 'quizzes' ? findItem('lessons', target.lessonId) : target
  return (
    <div className="learningOverview">
      <section className="courseSummary">
        <div className="row">
          <h2>{tr('Academy progress')}</h2>
          <strong>{percent}%</strong>
        </div>
        <progress max={total} value={done} aria-label={tr('Academy progress')} />
        <p>
          <b>{done} {tr('of')} {total} {tr('complete')}</b>
          {done !== total && <> · {tr('Answer every quiz question and solve each scenario.')}</>}
        </p>
        {Object.entries(counts).map(([kind, n]) => {
          const Icon = categoryIcons[kind]
          return (
            <Link className="row category" to={'/academy/' + kind} key={kind}>
              <Icon size={17} aria-hidden="true" />
              {tr(kind)}
              <span>{n} / {tr(catalog[kind].length)}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )
        })}
      </section>
      <section className="spotlight">
        <div className="nextHeading">
          <p>{tr(target ? 'Recommended next' : 'Training complete')}</p>
          <AcademyArt />
        </div>
        <h2>{tr(target?.title || 'All activities complete')}</h2>
        {target && (
          <p className="lessonMeta">
            {tr(names[target.kind])}
            {lesson?.level && <> · {tr(lesson.level)}</>}
            {lesson?.duration && <span><Clock3 size={14} aria-hidden="true" />{tr(lesson.duration)}</span>}
          </p>
        )}
        <Link className="primary" to={target ? '/academy/' + target.kind + '/' + target.id : '/practice'}>
          {tr(target ? 'Continue learning' : 'Visit practice lab')}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}

export function Dashboard({ owner, rows, user, labStats }) {
  const scans = readHistory(owner)
  const { target, done, counts, accuracy, percent } = summarize(rows)
  const totals = scanTotals(owner, scans)
  const recent = combined(visibleActivities(owner, rows), scans).slice(0, 5)
  const badges = [
    [BookOpen, 'First step', 'Complete a lesson', counts.lessons > 0],
    [Award, 'Full marks', 'Ace a quiz', rows.some(r => r.kind === 'quizzes' && !r.answers && r.score === r.max)],
    [ShieldCheck, 'Scam spotter', 'Solve every scenario', counts.scenarios === catalog.scenarios.length],
    [Trophy, 'Graduate', 'Complete all activities', done === total],
  ]
  return (
    <>
      <div className="dashboardHeading">
        <h1>{tr('Dashboard')}</h1>
        {user && (
          <p><CircleUserRound size={18} aria-hidden="true" />
            <span>{tr('Signed in as')} <bdi>{user.name}</bdi></span>
          </p>
        )}
      </div>
      {owner ? <p>{tr('Local scan totals and Academy progress are kept separately from history.')}</p> : <SignInNotice />}
      <div className="stats dashboardMetrics">
        {[
          ['Local scans', totals.count, ScanLine, 'scans'],
          ['High risk', totals.high, ShieldAlert, 'risks'],
          ['Lessons', counts.lessons, BookOpen, 'courses'],
          ['Quiz accuracy', accuracy === null ? '—' : accuracy + '%', Target, 'accuracy'],
        ].map(([label, value, Icon, style]) => (
          <div key={label} className={'metric ' + style}>
            <p>{tr(label)}</p>
            <Icon size={40} aria-hidden="true" />
            <strong>
              {value}{style === 'courses' && <small> / {catalog.lessons.length}</small>}
              {style === 'accuracy' && accuracy === null && <span className="sr-only">{tr('Finish a quiz to see your scores.')}</span>}
            </strong>
          </div>
        ))}
      </div>
      <LearningOverview {...{target, done, counts, percent}} />
      {owner && <Insights warnings={warningCounts(totals)} {...{ rows, user, done }} />}
      <div className="dashboardTools">
        <Link className="row labShortcut" to="/simulation">
          <span className="inline"><FlaskConical size={18} aria-hidden="true" />{tr('Simulation lab')}</span>
          <span className="inline">
            {labStats.attempts
              ? labStats.correct + ' / ' + labStats.attempts + ' ' + tr('correct this session')
              : tr('Start a simulation')}
            <ArrowRight size={16} />
          </span>
        </Link>
        <details className="achievements">
          <summary>
            <Trophy size={18} aria-hidden="true" />
            {tr('Achievements')}
            <span>
              {badges.filter((b) => b[3]).length} {tr('of')} {badges.length} {tr('earned')}
            </span>
          </summary>
          <div className="stats">
            {badges.map(([Icon, name, detail, earned]) => (
              <div key={name} className={'panel award ' + (earned ? 'earned' : '')}>
                <Icon />
                <strong>{tr(name)}</strong>
                <p>{tr(earned ? 'Earned' : detail)}</p>
              </div>
            ))}
          </div>
        </details>
      </div>
      <div className="spread">
        <h2>{tr('Recent activity')}</h2>
        <Link to="/history">{tr('Manage history →')}</Link>
      </div>
      {recent.length ? (
        <div className="activityList">
          {recent.map((item, i) => (
            <ActivityRow key={i} item={item} />
          ))}
        </div>
      ) : (
        <ActivityPlaceholder
          title="No recent activity."
          description={owner ? activityHint : 'Sign in to keep a record of your scans and lessons.'}
        />
      )}
    </>
  )
}

export function History(props) {
  if (!props.owner) return (
    <>
      <h1>{tr('History')}</h1>
      <ActivityPlaceholder
        title="Sign in to see your history"
        description="Sign in to save scan history and Academy progress in this browser. Guest activity isn’t saved."
      >
        <Link className="primary" to="/login">{tr('Sign in')} <ArrowRight size={17} aria-hidden="true" /></Link>
      </ActivityPlaceholder>
    </>
  )
  return <SavedHistory {...props} />
}
function SavedHistory({ owner, rows }) {
  const [{ rows: scans, damaged }, setScans] = useState(() => historyState(owner))
  const [params, setParams] = useSearchParams()
  const report = scans.find((item) => reportKey(item) === params.get('report')) ||
    scans.find(item => String(item.time) === params.get('report'))
  function show(item) {
    setParams(item ? { report: reportKey(item) } : {})
    window.scrollTo(0, 0)
  }
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [risk, setRisk] = useState('')
  const [notice, setNotice] = useState('')
  const [sort, setSort] = useState('new')
  const [page, setPage] = useState(0)
  const all = combined(visibleActivities(owner, rows), scans)
  if (sort === 'old') all.reverse()
  if (sort === 'risk') all.sort((a, b) => (b.type ? b.score : -1) - (a.type ? a.score : -1))
  const matches = all.filter(
    (r) =>
      (!filter || filter === r.type || filter === r.kind || (filter === 'scans' && r.type)) &&
      (!risk || r.level === risk) &&
      [describe(r), outcome(r), date(r.time), names[r.kind], ...(r.findings?.map((f) => f.title) ?? [])]
        .flatMap((value) => [value, tr(value)])
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  const pages = Math.max(1, Math.ceil(matches.length / 10))
  const current = Math.min(page, pages - 1)
  async function remove(items) {
    if (
      !window.confirm(
        tr('Delete') +
          ' ' +
          (items.length === 1 ? tr(describe(items[0])) : items.length + ' ' + tr('records')) +
          '? ' +
          tr('Dashboard totals, progress and achievements will stay saved.') + ' ' +
          tr('This cannot be undone.'),
      )
    )
      return
    try {
      const problem = await withAccountLock(owner, () =>
        removeHistory(owner, items, loadProgress(owner, true)))
      setScans(historyState(owner))
      setPage(current)
      setNotice(problem || 'Removed ' + items.length + (items.length === 1 ? ' record.' : ' records.'))
    } catch {
      setNotice('Could not update history.')
    }
  }
  if (report)
    return (
      <>
        <button onClick={() => show(null)}>{tr('← Back to history')}</button>
        <RiskResults result={report} lesson={findItem('lessons', relatedLesson(report))} />
      </>
    )
  if (!all.length) return (
    <>
      <h1>{tr('History')}</h1>
      {damaged && <p role="alert">{tr('Some saved reports could not be read.')}</p>}
      {notice && <p role="status">{tr(notice)}</p>}
      <ActivityPlaceholder title="No saved activity yet." description={activityHint} />
    </>
  )

  function clearFilters() {
    setQuery('')
    setFilter('')
    setRisk('')
    setPage(0)
    document.getElementById('history-search')?.focus()
  }
  return (
    <>
      <h1>{tr('History')}</h1>
      <p>
        {tr(
          'Clearing history removes activity entries and saved reports. Your Academy progress, achievements and dashboard totals stay saved.',
        )}
      </p>
      {damaged && <p role="alert">{tr('Some saved reports could not be read.')}</p>}
      <div className="toolbar" onChange={() => setPage(0)}>
        <input
          type="search"
          id="history-search"
          aria-label={tr('Search history')}
          placeholder={tr('Search activity or findings')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label={tr('Activity type')}
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value)
            setRisk('')
          }}
        >
          <option value="">{tr('All activity')}</option>
          <option value="scans">{tr('All scans')}</option>
          {Object.entries({ ...labels, ...names }).map(([id, label]) => (
            <option value={id} key={id}>
              {tr(label)}
            </option>
          ))}
        </select>
        {!Object.hasOwn(names, filter) && (
          <select aria-label={tr('Risk')} value={risk} onChange={(e) => setRisk(e.target.value)}>
            <option value="">{tr('All risks')}</option>
            {['High', 'Medium', 'Low'].map((level) => (
              <option key={level} value={level}>
                {tr(level)}
              </option>
            ))}
          </select>
        )}
        <select aria-label={tr('Sort history')} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">{tr('Newest first')}</option>
          <option value="old">{tr('Oldest first')}</option>
          <option value="risk">{tr('Highest risk')}</option>
        </select>
      </div>
      <div className="spread">
        <p role="status">
          {tr(notice)} {matches.length} {tr('of')} {all.length} {tr(all.length === 1 ? 'record' : 'records')}
        </p>
        {!!matches.length && (
          <button className="quiet" onClick={() => remove(matches)}>
            <Trash2 size={16} />
            {tr(matches.length === all.length ? 'Clear all history' : 'Delete matching records')}
          </button>
        )}
      </div>
      {matches.length ? (
        <>
          <Records items={matches.slice(current * 10, current * 10 + 10)} show={show} remove={remove} />
          {pages > 1 && (
            <nav aria-label={tr('History pages')} className="spread">
              <button disabled={!current} onClick={() => setPage(current - 1)}>
                {tr('Previous')}
              </button>
              <span>
                {tr('Page')} {tr(current + 1)} {tr('of')} {pages}
              </span>
              <button disabled={current === pages - 1} onClick={() => setPage(current + 1)}>
                {tr('Next')}
              </button>
            </nav>
          )}
        </>
      ) : (
        <ActivityPlaceholder
          filtered
          title="No matching activity"
          description="Try a different search or clear your filters."
        >
          <button className="secondary" onClick={clearFilters}>
            <RotateCcw size={16} aria-hidden="true" />{tr('Clear filters')}
          </button>
        </ActivityPlaceholder>
      )}
    </>
  )
}
function redactedScans(owner) {
  return readHistory(owner).map(({ time, type, findings, level, score }) => ({
    time,
    type,
    level,
    score,
    ids: findings.map((f) => f.id),
  }))
}
export function Preferences({
  cloudProgress,
  owner,
  languageControl,
  appearance,
  selectTheme,
  update,
  resetProgress,
  epoch,
  rows,
}) {
  const [notice, setNotice] = useState('')
  async function clear(scope) {
    const all = scope === 'all'
    if (
      !window.confirm(
        tr(
          all
            ? 'Remove all saved scans, Academy activity and preferences?'
            : 'Remove all lessons, attempts and achievements?',
        ) +
          ' ' +
          tr('This cannot be undone.'),
      )
    )
      return
    try {
      await resetProgress()
      if (all) {
        if (!saveHistory(owner, [])) throw Error()
        localStorage.removeItem(totalsKey(owner))
        localStorage.removeItem('phishingshield.language')
        localStorage.removeItem('phishingshield.theme')
        localStorage.removeItem('phishingshield.theme.v2')
        localStorage.removeItem('phishingshield.private')
        window.location.reload()
        return
      }
      setNotice('Academy progress reset.')
    } catch {
      setNotice('Could not finish clearing browser storage.')
    }
  }
  function exportData() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify({ scans: redactedScans(owner), academy: rows, totals: scanTotals(owner, readHistory(owner)) }, null, 2)], {
        type: 'application/json',
      }),
    )
    link.download = 'phishingshield-activity.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <div className="reader">
      <h1>{tr('Settings')}</h1>
      {languageControl}
      <p>{tr('Preferences apply to this browser.')}</p>
      <div className="options panel">
        <div>
          <Palette />
          <section>
            <h2>{tr('Appearance')}</h2>
            <p>{tr('Follow your device or choose a theme.')}</p>
          </section>
          <select
            aria-label={tr('Theme')}
            value={appearance}
            onChange={(e) => selectTheme(e.target.value)}
          >
            <option value="light">{tr('Light')}</option>
            <option value="dark">{tr('Dark')}</option>
            <option value="system">{tr('System')}</option>
          </select>
        </div>
      </div>
      <h2 className="groupTitle">{tr('Data management')}</h2>
      {owner && cloudProgress && <SyncPanel key={epoch} {...{owner, rows, update}} />}
      {!owner ? <SignInNotice /> : (
      <div className="options panel">
        <div>
          <Download />
          <section>
            <h2>{tr('Export activity')}</h2>
            <p>{tr('Download redacted scan data and Academy results as JSON.')}</p>
          </section>
          <button className="secondary" onClick={exportData}>
            {tr('Export JSON')}
          </button>
        </div>
        <div>
          <GraduationCap />
          <section>
            <h2>{tr('Reset Academy')}</h2>
            <p>{tr('Clear training history and badges. Keep saved scans.')}</p>
          </section>
          <button className="secondary error" onClick={() => clear('academy')}>
            {tr('Reset progress')}
          </button>
        </div>
        <div>
          <Trash2 />
          <section>
            <h2>{tr('Clear all app data')}</h2>
            <p>{tr('Remove history, progress and preferences from this browser.')}</p>
          </section>
          <button className="secondary error" onClick={() => clear('all')}>
            {tr('Clear all data')}
          </button>
        </div>
      </div>
      )}
      <p role="status">{tr(notice)}</p>
    </div>
  )
}
