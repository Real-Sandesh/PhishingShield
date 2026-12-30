import { Roadmap } from './Insights'
import versions from './lessonTranslations.json'
import { getLanguage, tr } from '../i18n'
import { useState } from 'react'
import { Link, NavLink, useParams, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  MessagesSquare,
  ArrowLeft,
  Clock3,
  Globe,
  Users,
  KeyRound,
  Smartphone,
  AppWindow,
  Link2,
  MailWarning,
  Fish,
  FlaskConical,
} from 'lucide-react'
import { catalog, quizRevision, findItem, lessonQuiz, summarize, total } from './progress'

const icons = {
  Fish,
  MailWarning,
  Globe,
  Users,
  Lock: KeyRound,
  Smartphone,
  Browser: AppWindow,
  Link: Link2,
}
const tabs = [
  ['lessons', 'Lessons', BookOpen],
  ['quizzes', 'Quizzes', GraduationCap],
  ['scenarios', 'Scenarios', MessagesSquare],
]
export default function Academy({ rows, record, recordQuiz, epoch }) {
  const { kind, id } = useParams()
  const { complete, draft, done, percent, target } = summarize(rows)
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state?.academy
  const view = state?.kind === kind ? state : { kind, search: '', filter: '' }
  const { search, filter } = view
  function change(patch) {
    navigate(location.pathname, { replace: true, state: { academy: { ...view, ...patch } } })
  }
  const back = state || view
  const group = tabs.find(([key]) => key === kind)
  if (!group) return <Navigate to="/academy" replace />
  const [, name, Symbol] = group
  const item = findItem(kind, id)
  if (id && !item) return <Navigate to={'/academy/' + kind} replace />
  if (item)
    return (
      <div className="reader">
        <Link className="inline" to={'/academy/' + back.kind} state={{ academy: back }}>
          <ArrowLeft size={16} />
          {tr('All')} {tr(back.kind)}
        </Link>
        {kind === 'lessons' ? (
          <Lesson back={back} item={item} finished={complete(kind, id)} attempt={draft(kind, id)} />
        ) : (
          <Challenge {...{ item, kind, record, recordQuiz, epoch, back }} revision={quizRevision(rows, id)} attempt={draft(kind, id)} />
        )}
      </div>
    )
  function matches(id) {
    if (filter === 'progress') return !!draft(kind, id)
    if (filter === 'done') return complete(kind, id)
    if (filter === 'todo') return !complete(kind, id) && !draft(kind, id)
    return true
  }
  const summary = x => x.description || (x.context ? x.context.split('. ')[0] + '.' : '')
  const list = catalog[kind].filter(
    (x) =>
      matches(x.id) &&
      [x.title, summary(x), x.context, x.level].filter(Boolean).flatMap(text => [text, tr(text)])
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  )
  return (
    <>
      <section className="academyTop panel">
        <div>
          <h1>{tr('Academy')}</h1>
          <p>{tr(target ? target.title : 'All activities complete')}</p>
          <Link
            className="primary"
            to={target ? '/academy/' + target.kind + '/' + target.id : '/practice'}
          >
            {tr(target ? 'Continue learning' : 'Practice again')}
            <ArrowRight size={16} />
          </Link>
        </div>
        <Link to="/dashboard">
          <strong>
            {percent}
            {tr('% complete')}
          </strong>
          <progress aria-label={tr('Academy progress')} max={total} value={done} />
          {done} {tr('of')} {total} {tr('activities')}
        </Link>
      </section>
      {kind === 'lessons' && <Roadmap {...{ complete, draft }} />}
      <nav className="subnav" aria-label={tr('Academy')}>
        {tabs.map(([key, text, Icon]) => (
          <NavLink key={key} to={'/academy/' + key}>
            <Icon size={18} />
            {tr(text)}
          </NavLink>
        ))}
        <Link to="/practice">
          <FlaskConical size={18} />
          {tr('Practice lab')}
        </Link>
      </nav>
      <div className="toolbar">
        <input
          type="search"
          placeholder={tr('Search ' + name.toLowerCase())}
          aria-label={tr('Search ' + name.toLowerCase())}
          value={search}
          onChange={(e) => change({ search: e.target.value })}
        />
        <select aria-label={tr('Completion')} value={filter} onChange={(e) => change({ filter: e.target.value })}>
          <option value="">{tr('All activities')}</option>
          <option value="todo">{tr('To do')}</option>
          {kind !== 'scenarios' && <option value="progress">{tr('In progress')}</option>}
          <option value="done">{tr('Completed')}</option>
        </select>
      </div>
      <div className="tiles curriculum">
        {list.map((x) => {
          const Icon = icons[x.icon] || Symbol
          const finished = complete(kind, x.id)
          const duration = x.questions ? findItem('lessons', x.lessonId).duration : x.duration
          const attempt = draft(kind, x.id)
          const tried = kind !== 'lessons' && rows.some((r) => r.kind === kind && r.id === x.id)
          return (
            <Link
              key={x.id}
              className="tile"
              state={{ academy: view }}
              to={attempt ? '/academy/quizzes/' + attempt.id : '/academy/' + kind + '/' + x.id}
            >
              <div className="row">
                <Icon size={17} />
                {attempt ? (
                  <span className="quizProgress">{finished && tr('Completed') + ' · '}{tr('In progress')} · {attempt.answers.length}/{attempt.max}</span>
                ) : finished ? (
                  <span className="success">
                    <CheckCircle2 size={16} /> {tr('Completed')}
                  </span>
                ) : (
                  <small>
                    {tr(x.level || (x.questions ? x.questions.length + ' questions' : 'Scenario'))}
                  </small>
                )}
              </div>
              <h2>
                <small>{tr(String(catalog[kind].indexOf(x) + 1).padStart(2, '0'))}</small>
                {tr(x.title)}
              </h2>
              <p>{tr(summary(x))}</p>
              <div className="row bottom">
                {tr(attempt ? 'Resume quiz' : finished ? 'Review' : tried ? 'Try again' : duration || 'Start')}
                <ArrowRight size={17} />
              </div>
            </Link>
          )
        })}
      </div>
      {!list.length && <p role="status">{tr('No matches. Try another search or filter.')}</p>}
    </>
  )
}
function Lesson({ item, finished, attempt, back }) {
  const lesson = getLanguage() === 'ne' ? (versions[item.id] ?? item) : item
  const quiz = lessonQuiz(item.id)
  return (
    <article>
      <h1>{tr(item.title)}</h1>
      <span className="inline">
        <Clock3 size={15} />
        {tr(item.duration)} · {tr(item.level)} · {tr(quiz.questions.length + ' questions')}
      </span>
      <div className="prose">
        {lesson.content.map((block, i) =>
          block.heading ? (
            <h2 key={i}>{tr(block.heading)}</h2>
          ) : block.items ? (
            <ul key={i}>
              {block.items.map((point, j) => (
                <li key={j}>
                  {point.label && <strong>{tr(point.label)}</strong>}
                  {tr(point.text)}
                </li>
              ))}
            </ul>
          ) : (
            <p key={i}>{tr(block.text)}</p>
          ),
        )}
      </div>
      <section className="panel">
        <h2>{tr('Key takeaways')}</h2>
        {lesson.takeaways.map((text) => (
          <p key={text}>
            <CheckCircle2 size={17} /> {tr(text)}
          </p>
        ))}
      </section>
      <div className="lessonActions">
        {finished && (
          <strong className="lessonDone" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            {tr('Lesson completed')}
          </strong>
        )}
        <Link className="primary" state={{ academy: back }} to={'/academy/quizzes/' + quiz.id}>
          <GraduationCap size={19} aria-hidden="true" />
          {tr(attempt ? 'Resume quiz' : 'Take quiz')}
          {attempt && ' · ' + attempt.answers.length + '/' + attempt.max}
        </Link>
        <Link className="secondary lessonNext" to="/academy/lessons" state={{ academy: back }}>
          <ArrowLeft size={18} aria-hidden="true" />
          {tr('Back to Academy')}
        </Link>
      </div>
    </article>
  )
}
function shuffle(questions) {
  return questions.map((q) => {
    const order = q.options.map((_, i) => i)
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    return order
  })
}
function Challenge({ item, kind, record, recordQuiz, attempt, revision, epoch, back }) {
  const [expected, setExpected] = useState(revision)
  const [started] = useState(epoch)
  const [saving, setSaving] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [retry, setRetry] = useState(null)
  const [answers, setAnswers] = useState(() => attempt?.answers ?? [])
  const [index, setIndex] = useState(() => answers.length)
  const quiz = kind === 'quizzes'
  const [practice, setPractice] = useState(null)
  const questions = practice ?? (quiz
    ? item.questions
    : [
        {
          question: item.context,
          options: item.options.map((o) => o.text),
          correctAnswer: item.options.findIndex((o) => o.correct),
        },
      ])
  const [order, setOrder] = useState(() => shuffle(questions))
  const q = questions[index]
  const choice = answers[index]
  const answered = choice !== undefined
  const last = index === questions.length - 1
  const score = answers.filter((answer, i) => answer === questions[i].correctAnswer).length
  async function choose(i) {
    if (answered || saving) return
    const nextAnswers = [...answers, i]
    if (!practice) {
      setSaving(true)
      const result = quiz ? await recordQuiz(item, nextAnswers, expected)
        : await record(kind, item.id, Number(i === q.correctAnswer), questions.length)
      setSaving(false)
      if (result.status === 'conflict') return setBlocked(true)
      if (result.status === 'failed') return setRetry(i)
      setExpected(result.revision)
      setRetry(null)
    }
    setAnswers(nextAnswers)
  }
  if (blocked || started !== epoch || (quiz && !practice && expected !== revision && !saving && expected !== undefined)) {
    return <section className="panel">
      <p role="alert">{tr('Progress changed in another tab. Reload to continue from the saved attempt.')}</p>
      <button className="primary" onClick={() => window.location.reload()}>{tr('Reload activity')}</button>
    </section>
  }
  const next = catalog[kind][catalog[kind].indexOf(item) + 1]
  return (
    <article>
      <h1>{tr(item.title)}</h1>
      {quiz && (
        <span className="inline">
          <Clock3 size={15} aria-hidden="true" />
          {tr('Estimated time')} · {tr(findItem('lessons', item.lessonId).duration)}
        </span>
      )}
      <div className="row">
        <span>
          {tr(quiz ? 'Question ' + (index + 1) + ' of ' + questions.length : 'What would you do?')}
        </span>
        <span>
          {score} {tr('correct')}
        </span>
      </div>
      <progress aria-label={tr('Questions answered')} value={answers.length} max={questions.length} />
      {practice && <small>{tr('Practice only · saved score unchanged')}</small>}
      <h2 className="question">{tr(q.question)}</h2>
      {order[index].map((i, position) => (
        <button
          className={
            'option ' + (answered && q.correctAnswer === i ? 'right' : choice === i ? 'wrong' : '')
          }
          key={index + '-' + i}
          disabled={answered || saving || retry !== null}
          onClick={() => choose(i)}
        >
          <b>{tr('ABCD'[position])}</b>
          {tr(q.options[i])}
          {answered && q.correctAnswer === i && <CheckCircle2 size={18} />}
        </button>
      ))}
      {retry !== null && (
        <button className="secondary" onClick={() => choose(retry)} disabled={saving}>{tr('Retry saving answer')}</button>
      )}
      {answered && (
        <section className="panel feedback" role="status">
          <h3>{tr(choice === q.correctAnswer ? 'Correct' : 'Review this answer')}</h3>
          <p>{tr(quiz ? q.explanation : item.options[choice].feedback)}</p>
          {choice !== q.correctAnswer && (
            <p>
              <strong>{tr('Best answer')}</strong> · {tr(q.options[q.correctAnswer])}
            </p>
          )}
          {last && (
            <p>
              <strong>
                {tr('Final score ·')} {score}/{questions.length}
              </strong>{' '}
              {tr(quiz || score === questions.length ? ' · Completed' : ' · Retry for full marks')}
            </p>
          )}
        </section>
      )}
      {last && answered && quiz && score < questions.length && (
        <details className="review">
          <summary>{tr('Review missed questions')}</summary>
          <button className="secondary" onClick={() => {
            const missed = questions.filter((q,i) => answers[i] !== q.correctAnswer)
            setPractice(missed)
            setOrder(shuffle(missed))
            setIndex(0)
            setAnswers([])
            window.scrollTo(0,0)
          }}>{tr('Retry missed questions')}</button>
          {questions.map(
            (question, i) =>
              answers[i] !== question.correctAnswer && (
                <section key={question.id}>
                  <h3>{tr(question.question)}</h3>
                  <p>
                    {tr('Your choice ·')} {tr(question.options[answers[i]])}
                  </p>
                  <p>
                    {tr('Best answer ·')} {tr(question.options[question.correctAnswer])}
                  </p>
                  <p>{tr(question.explanation)}</p>
                </section>
              ),
          )}
        </details>
      )}
      {answered && (
        <div className="actions">
          {last ? (
            <>
              <button
                className="secondary"
                onClick={() => {
                  setIndex(0)
                  setAnswers([])
                  setPractice(null)
                  setOrder(shuffle(quiz ? item.questions : questions))
                }}
              >
                {tr('Try again')}
              </button>
              {quiz ? (
                <Link className="primary" to="/academy/lessons"
                  state={{ academy: { ...back, filter: ['progress', 'todo'].includes(back.filter) ? '' : back.filter } }}>
                  <ArrowLeft size={16} /> {tr('Back to Academy')}
                </Link>
              ) : next ? (
                <Link className="primary" to={'/academy/' + kind + '/' + next.id}>
                  {tr('Next')} {tr('scenario')}
                </Link>
              ) : (
                <Link to="/dashboard" className="primary">
                  {tr('View progress')}
                </Link>
              )}
              {quiz && <Link to={'/academy/lessons/' + item.lessonId}>{tr('Review lesson')}</Link>}
            </>
          ) : (
            <button className="primary" onClick={() => setIndex(index + 1)}>
              {tr('Next question')}
            </button>
          )}
        </div>
      )}
    </article>
  )
}
