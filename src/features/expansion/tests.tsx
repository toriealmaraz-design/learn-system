import { useEffect, useState } from 'react'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { expansionCall } from '../../lib/expansion/client'
import { deadline, type Assessment } from '../../lib/expansion/rules'
import { db } from '../../lib/db'
import './expansion.css'
type Test = { id: string; definition: Omit<Assessment, 'questions'> & { questions: { id: string; prompt: string; options: string[] }[] } }
type Attempt = { id: string; test_id: string; started_at: string; submitted_at: string | null; score: number | null; reviewed_at: string | null; feedback: string }
export function TestsPage() {
  const [tests, setTests] = useState<Test[]>([])
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [active, setActive] = useState<Test | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [startedAt, setStartedAt] = useState('')
  const [message, setMessage] = useState('Loading assessments…')
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  async function load() {
    const d = await expansionCall<{ tests: Test[]; attempts: Attempt[] }>('tests')
    setTests(d.tests); setAttempts(d.attempts); setMessage(d.tests.length ? '' : 'Your teacher has not scheduled any tests for your class.')
  }
  useEffect(() => { let active = true; void expansionCall<{ tests: Test[]; attempts: Attempt[] }>('tests').then(d => { if (active) { setTests(d.tests); setAttempts(d.attempts); setMessage(d.tests.length ? '' : 'Your teacher has not scheduled any tests for your class.') } }).catch(e => { if (active) setMessage(e.message) }); return () => { active = false } }, [])
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [])
  async function start(test: Test) {
    setBusy(true)
    try {
      const d = await expansionCall<{ attempt: { id: string; started_at: string } }>('tests', { action: 'start', testId: test.id })
      const saved = await db.settings.get(`test-draft:${d.attempt.id}`)
      setAnswers((saved?.value as Record<string, number>) ?? {}); setStartedAt(d.attempt.started_at); setActive(test); setMessage('')
      await load()
    } catch (e) { setMessage((e as Error).message) } finally { setBusy(false) }
  }
  async function answer(questionId: string, value: number) {
    const next = { ...answers, [questionId]: value }; setAnswers(next)
    const attempt = attempts.find(a => a.test_id === active?.id)
    if (attempt) await db.settings.put({ key: `test-draft:${attempt.id}`, value: next })
  }
  async function submit() {
    if (!active) return
    setBusy(true)
    try {
      const result = await expansionCall<{ score: number }>('tests', { action: 'submit', testId: active.id, answers })
      const attempt = attempts.find(a => a.test_id === active.id)
      if (attempt) await db.settings.delete(`test-draft:${attempt.id}`)
      setActive(null); await load(); setMessage(`Submitted: ${result.score}%. Your teacher will review your answers.`)
    } catch (e) { setMessage((e as Error).message) } finally { setBusy(false) }
  }
  const end = active ? deadline(active.definition as Assessment, startedAt) : 0
  return <div className="page expansion stack"><PageHeader eyebrow="One attempt · teacher reviewed" title="Unit & term tests" subtitle="Tests need an internet connection. Every question counts equally; unanswered questions count as incorrect. Your timer continues if you leave." />
    <ButtonLink to="/home" variant="secondary">Back to learning</ButtonLink>
    {message && <p role="status">{message}</p>}
    {active ? <Card className="stack"><h2>{active.definition.title}</h2><p role="timer">{Math.max(0, Math.ceil((end - now) / 60000))} minutes remaining</p>
      {active.definition.questions.map((q, i) => <fieldset key={q.id}><legend>{i + 1}. {q.prompt}</legend>{q.options.map((option, index) => <label key={index}><input type="radio" name={q.id} checked={answers[q.id] === index} disabled={busy || now >= end} onChange={() => void answer(q.id, index)} /> {option}</label>)}</fieldset>)}
      <p>{Object.keys(answers).length} / {active.definition.questions.length} answered</p>
      <Button disabled={busy || now >= end} onClick={() => void submit()}>Submit final answers</Button>
      {now >= end && <p>Your time has ended. Ask your teacher for help; answers cannot be submitted after the deadline.</p>}
      <Button variant="secondary" onClick={() => setActive(null)}>Leave test (timer continues)</Button>
    </Card> : <div className="expansion__grid">{tests.map(test => {
      const attempt = attempts.find(a => a.test_id === test.id)
      const open = now >= Date.parse(test.definition.opensAt) && now < Date.parse(test.definition.closesAt)
      return <Card className="stack" key={test.id}><p className="eyebrow">{test.definition.kind} · {test.definition.subjectId}</p><h2>{test.definition.title}</h2><p>{test.definition.questions.length} questions · {test.definition.durationMinutes} minutes</p><p>{new Date(test.definition.opensAt).toLocaleString()} – {new Date(test.definition.closesAt).toLocaleString()}</p>
        {attempt?.submitted_at ? <><p>{attempt.score}% · {attempt.reviewed_at ? 'Teacher reviewed' : 'Awaiting review'}</p>{attempt.reviewed_at && <p>{attempt.feedback}</p>}</> : <Button disabled={busy || !open} onClick={() => void start(test)}>{attempt ? 'Resume test' : open ? 'Start test' : 'Outside scheduled window'}</Button>}
      </Card>
    })}</div>}
  </div>
}
