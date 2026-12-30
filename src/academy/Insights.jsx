import { useEffect, useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { tr, getLanguage } from '../i18n'
import { catalog, learningDay, findItem, lessonQuiz, total } from './progress'
import PdfButton from '../PdfButton'

export function Roadmap({ complete, draft }) {
  const minutes = catalog.lessons.reduce((sum,lesson) => {
    if (complete('lessons',lesson.id)) return sum
    const attempt = draft('lessons',lesson.id)
    const remaining = attempt ? 1 - attempt.answers.length / attempt.max : 1
    return sum + Math.ceil(parseInt(lesson.duration,10)*remaining)
  },0)
  return <details className="trail">
    <summary>{tr('Learning roadmap')} <span>{tr('Lessons left')} · ~{tr(minutes+' min')}</span></summary>
    <ol>
      {catalog.lessons.map((lesson,i) => {
        const attempt = draft('lessons',lesson.id)
        const done = complete('lessons',lesson.id)
        return <li key={lesson.id}>
          <Link to={attempt ? '/academy/quizzes/'+attempt.id : '/academy/lessons/'+lesson.id}>
            <b>{done ? '✓' : i+1}</b>
            <span>{tr(lesson.title)}<small>{tr(attempt ? 'In progress' : done ? 'Completed' : lesson.duration)}</small></span>
          </Link>
        </li>
      })}
    </ol>
    <Link to="/academy/scenarios">{tr('Scenarios')} →</Link>
  </details>
}

export function Insights({ rows, warnings, user, done }) {
  const [now, setNow] = useState(() => new Date())
  const today = learningDay(now)
  useEffect(() => {
    let timer
    function refresh() {
      clearTimeout(timer)
      const current = new Date()
      setNow(current)
      const midnight = new Date(current)
      midnight.setHours(24, 0, 0, 0)
      timer = setTimeout(refresh, midnight - current + 50)
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  const days = new Map()
  const topics = new Map()
  const quizzes = rows.filter(r => r.kind === 'quizzes' && !r.answers).sort((a,b) => b.time-a.time)
  for (const r of rows) {
    for (const d of new Set([r.time, ...(r.prior || [])].map(learningDay)))
      days.set(d,(days.get(d)||0)+1)
  }
  for (const r of quizzes) if (!topics.has(r.id)) topics.set(r.id,r)
  const recent = quizzes.slice(0,4)
  const change = recent.length > 1
    ? Math.round(100*recent[0].score/recent[0].max) - Math.round(100*recent[1].score/recent[1].max)
    : null
  const review = [...topics.values()].filter(r=>r.score<r.max).sort((a,b)=>a.score/a.max-b.score/b.max)[0]
  const lesson = review && findItem('lessons',findItem('quizzes',review.id).lessonId)
  const week = Array.from({length:7},(_,i) => days.get(today-6+i)||0)
  let streak = 0
  const start = days.has(today) ? today : today-1
  while (days.has(start-streak)) streak++
  const fmt = new Intl.DateTimeFormat(getLanguage(),{weekday:'short',timeZone:'UTC'})
  return <section className="insights">
    {done === total && <div className="earnedCertificate">
      <h2>{tr('Academy complete')}</h2>
      <PdfButton certificate lines={[tr('Certificate of completion'),user.name,
        tr('Completed all PhishingShield Academy activities'),tr('Self-paced learning')+' · '+total+' '+tr('activities'),
        tr('Issued')+' '+now.toLocaleDateString(getLanguage())]} />
    </div>}
    {rows.length > 0 && <div className="insightGrid">
      <section>
        <h2>{tr('Last 7 days')}</h2>
        <p>{tr('Learning streak')} · {streak} {tr(streak === 1 ? 'day' : 'days')}</p>
        {streak >= 7 && <strong>{tr('Milestone unlocked · 7 days in a row')}</strong>}
        <div className="week">
          {week.map((count,i) => <span key={i}>{count}
            <svg viewBox="0 0 24 54" aria-hidden="true">
              {count > 0 && <rect x="5" y={52-50*count/Math.max(1,...week)} width="14" height={2+50*count/Math.max(1,...week)} rx="2" />}
            </svg>
            {fmt.format((today-6+i)*86400000)}
          </span>)}
        </div>
        <small>{tr('Saved activities per day')}</small>
      </section>
      <section>
        <h2>{tr('Recent quiz scores')}</h2>
        {quizzes.length === 0 && <p>{tr('Finish a quiz to see your scores.')}</p>}
        {change !== null && <p>{tr('Since previous quiz')} · {change > 0 ? '+' : ''}{change} {tr('percentage points')}</p>}
        {recent.map((r,i) => <div className="trend" key={i}>
          <span>{tr(findItem('quizzes',r.id).title)}</span>
          <strong>{Math.round(100*r.score/r.max)}%</strong>
          <progress aria-label={tr(findItem('quizzes',r.id).title)} value={r.score} max={r.max}/>
        </div>)}
      </section>
    </div>}
    {lesson && <div className="reviewTopic">
      <h2>{tr('Worth revisiting')}</h2>
      <p>{tr(lesson.title)} · {review.score}/{review.max}</p>
      <Link to={'/academy/lessons/'+lesson.id}>{tr('Review lesson')} →</Link>
      <Link to={'/academy/quizzes/'+lessonQuiz(lesson.id).id}>{tr('Try again')} →</Link>
    </div>}
    {warnings.length > 0 && (
      <section className="scanSigns">
        <h2><TriangleAlert size={18} aria-hidden="true" />{tr('Frequent signs in local scans')}</h2>
        <ul>
          {[...warnings].sort((a,b) => b[1]-a[1]).slice(0,3).map(([name,n]) => (
            <li key={name}><span>{tr(name)}</span><strong>×{n}</strong></li>
          ))}
        </ul>
      </section>
    )}
  </section>
}
