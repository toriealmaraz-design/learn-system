import { useEffect, useState } from 'react'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { useAuth } from '../../lib/auth/context'
import { expansionCall } from '../../lib/expansion/client'
import { certificateEligible, type Assessment } from '../../lib/expansion/rules'
import './expansion.css'
type Report = { id: string; test_id: string; pupil_id: string; score: number | null; submitted_at: string | null; reviewed_at: string | null; feedback: string; answers: Record<string, number> | null }
type Test = { id: string; definition: Assessment }
export function ExpansionAdmin() {
  const { parent, ready } = useAuth()
  const [tests, setTests] = useState<Test[]>([])
  const [attempts, setAttempts] = useState<Report[]>([])
  const [definition, setDefinition] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pupilId, setPupilId] = useState('')
  const [nickname, setNickname] = useState('')
  const [guardianId, setGuardianId] = useState('')
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function load() {
    const d = await expansionCall<{ tests: Test[]; attempts: Report[] }>('tests?admin=1')
    setTests(d.tests); setAttempts(d.attempts)
  }
  useEffect(() => { let active = true; if (parent?.role !== 'guardian' && parent) void expansionCall<{ tests: Test[]; attempts: Report[] }>('tests?admin=1').then(d => { if (active) { setTests(d.tests); setAttempts(d.attempts) } }).catch(e => { if (active) setMessage(e.message) }); return () => { active = false } }, [parent])
  async function action(work: () => Promise<unknown>, success: string) {
    setBusy(true); setMessage('')
    try { await work(); await load(); setMessage(success) } catch (e) { setMessage((e as Error).message) } finally { setBusy(false) }
  }
  if (!ready) return <div className="page">Checking access…</div>
  if (!parent || parent.role === 'guardian') return <div className="page stack"><h1>Administrator access required</h1><ButtonLink to="/signin">Sign in</ButtonLink></div>
  return <div className="page expansion stack"><PageHeader eyebrow="Teacher tools" title="Assessments & guardian access" subtitle="Neon setup is required for these private records. Existing local lesson practice stays independent." /><ButtonLink to="/admin" variant="secondary">Back to admin</ButtonLink>
    {message && <p role="status">{message}</p>}
    <div className="expansion__grid"><Card className="stack"><h2>Schedule an assessment</h2><p>Import a teacher-authored JSON definition, check every question and answer, then publish. See docs/expansions.md for its format. Published tests are immutable; each learner gets one timed attempt.</p>
      <label>Definition file<input type="file" accept=".json" onChange={e => { const file = e.target.files?.[0]; if (file) void file.text().then(setDefinition) }} /></label>
      <label>Assessment JSON<textarea value={definition} onChange={e => setDefinition(e.target.value)} spellCheck={false} /></label>
      <Button disabled={busy || !definition} onClick={() => void action(() => expansionCall('tests?admin=1', JSON.parse(definition)), 'Assessment published after your content check.')}>Publish checked assessment</Button>
    </Card><Card className="stack"><h2>Link a guardian</h2><p>Use only the child’s nickname. Existing guardian accounts keep their password. Give new guardians their initial password privately; never send it in a public message.</p>
      <label>Guardian email<input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Initial password (new account only)<input className="input" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
      <label>Approved pupil ID<input className="input" value={pupilId} onChange={e => setPupilId(e.target.value)} /></label>
      <label>Nickname<input className="input" maxLength={20} value={nickname} onChange={e => setNickname(e.target.value)} /></label>
      <Button disabled={busy || !email || !pupilId || !nickname} onClick={() => void action(async () => { const d = await expansionCall<{ guardianId: string }>('guardians', { email, ...(password ? { password } : {}), pupilId, nickname }); setGuardianId(d.guardianId); setPassword('') }, 'Guardian linked. They can sign in at /signin.')}>Save guardian link</Button>
      <label>Guardian ID (for unlinking)<input className="input" value={guardianId} onChange={e => setGuardianId(e.target.value)} /></label>
      <Button variant="danger" disabled={busy || !guardianId || !pupilId} onClick={() => void action(() => expansionCall('guardians', { guardianId, pupilId }, 'DELETE'), 'Guardian access to this learner revoked.')}>Revoke link to this pupil</Button>
    </Card></div>
    <h2>Scheduled tests</h2>{!tests.length && <p>No published tests.</p>}
    <div className="expansion__grid">{tests.map(t => <Card key={t.id}><h3>{t.definition.title}</h3><p>{t.definition.classId} · {t.definition.kind} · {t.definition.questions.length} questions</p><p>Test ID: {t.id}</p><p>{attempts.filter(a => a.test_id === t.id && a.submitted_at).length} submitted / {attempts.filter(a => a.test_id === t.id).length} started</p></Card>)}</div>
    <h2>Teacher review & certificate verification</h2>{!attempts.length && <p>No learner attempts yet.</p>}
    {attempts.map(a => { const test = tests.find(t => t.id === a.test_id); return <Card className="stack" key={a.id}><h3>{test?.definition.title ?? a.test_id}</h3><p>Pupil ID: {a.pupil_id}</p><p>{a.submitted_at ? `${a.score}% · ${a.reviewed_at ? 'Reviewed' : 'Awaiting teacher review'}` : 'In progress / not submitted'}</p>
      {a.submitted_at && <details><summary>Review submitted answers</summary>{test?.definition.questions.map(q => <p key={q.id}>{q.prompt} — learner: {a.answers?.[q.id] === undefined ? 'Unanswered' : q.options[a.answers[q.id]]}; correct: {q.options[q.answer]}</p>)}</details>}
      {a.submitted_at && !a.reviewed_at && <><label>Teacher feedback<textarea value={feedback[a.id] ?? ''} onChange={e => setFeedback({ ...feedback, [a.id]: e.target.value })} /></label><Button disabled={busy || !feedback[a.id]?.trim()} onClick={() => void action(() => expansionCall('review', { attemptId: a.id, feedback: feedback[a.id] }), 'Teacher review recorded.')}>Confirm review</Button></>}
      {a.reviewed_at && <p>{a.feedback}</p>}
      {certificateEligible({ score: a.score, reviewedAt: a.reviewed_at, submittedAt: a.submitted_at }) && <Button disabled={busy} onClick={() => void action(() => expansionCall('certificates', { attemptId: a.id }), 'Verified certificate issued (or already exists).')}>Verify and issue certificate</Button>}
    </Card> })}
  </div>
}
