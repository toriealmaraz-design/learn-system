import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { Button } from '../../components/button'
import { Icon } from '../../components/icon'
import { QUIZ_QUESTIONS, type QuizQuestion } from '../../content/quiz-bank'

const DURATIONS = [5, 10, 15]

type SubjectFilter = 'all' | QuizQuestion['subject']
type ExamFilter = 'all' | QuizQuestion['exam']

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = out[i]
    out[i] = out[j]
    out[j] = tmp
  }
  return out
}

export function QuizPage() {
  const [subject, setSubject] = useState<SubjectFilter>('all')
  const [exam, setExam] = useState<ExamFilter>('all')
  const [duration, setDuration] = useState(5)
  const [running, setRunning] = useState(false)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [remaining, setRemaining] = useState(0)
  const [finished, setFinished] = useState(false)
  const timerRef = useRef<number | null>(null)

  const pool = QUIZ_QUESTIONS.filter((q) => (subject === 'all' || q.subject === subject) && (exam === 'all' || q.exam === exam))

  function start() {
    if (pool.length === 0) return
    const qs = shuffle(pool).slice(0, Math.min(10, pool.length))
    setQuestions(qs)
    setIndex(0)
    setAnswers([])
    setFinished(false)
    setRemaining(duration * 60)
    setRunning(true)
  }

  useEffect(() => {
    if (!running || finished) return
    timerRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setFinished(true)
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => { if (timerRef.current) window.clearInterval(timerRef.current) }
  }, [running, finished])

  function answer(choice: number) {
    setAnswers((a) => {
      const next = [...a]
      next[index] = choice
      return next
    })
  }

  function next() {
    if (index + 1 >= questions.length) {
      setFinished(true)
    } else {
      setIndex((i) => i + 1)
    }
  }

  function reset() {
    setRunning(false)
    setFinished(false)
    setQuestions([])
    setIndex(0)
    setAnswers([])
  }

  const score = questions.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0)
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')

  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="Quiz" title="Timed quiz" subtitle="Past-question style. Pick a bank, set a timer, answer." actions={<Link className="btn btn--ghost btn--sm" to="/home">Home</Link>} />
      {!running ? (
        <Card className="stack">
          <h2 className="card__title">Choose a quiz</h2>
          <label className="field">
            <span>Subject</span>
            <select className="select" value={subject} onChange={(e) => setSubject(e.target.value as SubjectFilter)}>
              <option value="all">All subjects</option>
              <option value="maths">Maths</option>
              <option value="english">English</option>
              <option value="science">Science</option>
              <option value="social">Social studies</option>
            </select>
          </label>
          <label className="field">
            <span>Exam</span>
            <select className="select" value={exam} onChange={(e) => setExam(e.target.value as ExamFilter)}>
              <option value="all">All</option>
              <option value="BECE">BECE</option>
              <option value="WASSCE">WASSCE</option>
            </select>
          </label>
          <label className="field">
            <span>Duration (minutes)</span>
            <select className="select" value={String(duration)} onChange={(e) => setDuration(Number(e.target.value))}>
              {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <p className="muted">Questions available: {pool.length}. Quiz uses up to 10.</p>
          <Button onClick={start} disabled={pool.length === 0} icon={<Icon name="play" size={16} />}>Start quiz</Button>
        </Card>
      ) : finished ? (
        <Card className="stack">
          <h2 className="card__title">Results</h2>
          <p style={{ fontSize: 32, fontWeight: 700, margin: 0 }}>{score} / {questions.length}</p>
          <p className="muted">{Math.round((score / questions.length) * 100)}% correct</p>
          <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 8 }}>
            {questions.map((q, i) => (
              <li key={q.id} style={{ padding: '8px 10px', borderRadius: 10, background: answers[i] === q.answer ? 'var(--success-soft, #dcfce7)' : 'var(--error-soft, #fee2e2)' }}>
                <strong>{i + 1}. {q.question}</strong>
                <p className="muted" style={{ margin: '4px 0 0', fontSize: 12 }}>{answers[i] === q.answer ? 'Correct' : `Your answer: ${q.options[answers[i]] ?? '—'} · Correct: ${q.options[q.answer]}`}</p>
                <p className="muted" style={{ margin: '2px 0 0', fontSize: 12 }}>{q.explanation}</p>
              </li>
            ))}
          </ul>
          <Button onClick={reset}>Try again</Button>
        </Card>
      ) : (
        <Card className="stack">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <p className="eyebrow" style={{ margin: 0 }}>Question {index + 1} of {questions.length}</p>
            <p style={{ margin: 0, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{mm}:{ss}</p>
          </div>
          <h2 className="card__title">{questions[index]?.question}</h2>
          <div className="stack" style={{ gap: 8 }}>
            {questions[index]?.options.map((opt, i) => (
              <button key={i} type="button" className={`btn ${answers[index] === i ? 'btn--primary' : 'btn--secondary'}`} onClick={() => answer(i)} style={{ textAlign: 'left', justifyContent: 'flex-start' }}>
                {opt}
              </button>
            ))}
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Button onClick={next} disabled={answers[index] === undefined}>{index + 1 >= questions.length ? 'Finish' : 'Next'}</Button>
            <Button variant="ghost" onClick={() => setFinished(true)}>End early</Button>
          </div>
        </Card>
      )}
    </main>
  )
}