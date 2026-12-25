import { useEffect, useState } from 'react'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { useAuth } from '../../lib/auth/context'
import './lms-admin.css'

type Cohort = { id: string; name: string; level: string; term: string; academic_year: string; learner_count: number }
type Learner = { id: string; nickname: string; class_id: string }

export function LmsAdmin() {
  const { parent } = useAuth()
  const [cohorts, setCohorts] = useState<Cohort[]>([])
  const [learners, setLearners] = useState<Learner[]>([])
  const [summary, setSummary] = useState<{ learners: number; cohorts: number; assignments: number; pendingSubmissions: number } | null>(null)
  const [queue, setQueue] = useState<Array<{id:string; nickname:string; lesson_id:string; status:string}>>([])
  const [name, setName] = useState('')
  const [level, setLevel] = useState('B4')
  const [term, setTerm] = useState('Term 1')
  const [message, setMessage] = useState('')

  async function load() {
    const [c, a, q] = await Promise.all([
      fetch('/api/lms/cohorts', { credentials: 'same-origin' }).then(r => r.json()).catch(() => null),
      fetch('/api/lms/analytics', { credentials: 'same-origin' }).then(r => r.json()).catch(() => null),
      fetch('/api/lms/review-queue', { credentials: 'same-origin' }).then(r => r.json()).catch(() => null),
    ])
    if (c?.ok) { setCohorts(c.cohorts || []); setLearners(c.learners || []) }
    if (a?.ok) setSummary(a.summary || null)
    if (q?.ok) setQueue(q.items || [])
  }

  useEffect(() => { void load() }, [])

  async function createCohort() {
    setMessage('')
    const res = await fetch('/api/lms/cohorts', { method:'POST', credentials:'same-origin', headers:{'content-type':'application/json'}, body: JSON.stringify({ action:'create', name, level, term, academicYear:'2026/2027' }) })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.ok) { setMessage(data.error || 'Could not create cohort'); return }
    setName(''); setMessage('Cohort created.'); await load()
  }

  if (!parent) {
    return (
      <div className="page">
        <Card className="stack">
          <h1>Instructor LMS</h1>
          <p className="muted">Sign in as the instructor/parent to manage cohorts, learners, grading, and analytics.</p>
          <ButtonLink to="/account">Sign in</ButtonLink>
        </Card>
      </div>
    )
  }

  return (
    <div className="page lms-admin">
      <header className="lms-admin__head">
        <div>
          <p className="eyebrow">Single-instructor LMS</p>
          <h1>Instructor console</h1>
          <p className="muted">Manage cohorts, track learners, review submissions, and run the 3-month curriculum at scale.</p>
        </div>
        <ButtonLink to="/curriculum" variant="secondary">Curriculum plan</ButtonLink>
      </header>

      <div className="lms-admin__kpis">
        <Card className="kpi"><span className="kpi__label">Learners</span><strong>{summary?.learners ?? learners.length}</strong></Card>
        <Card className="kpi"><span className="kpi__label">Cohorts</span><strong>{summary?.cohorts ?? cohorts.length}</strong></Card>
        <Card className="kpi"><span className="kpi__label">Assignments</span><strong>{summary?.assignments ?? 0}</strong></Card>
        <Card className="kpi"><span className="kpi__label">Pending review</span><strong>{summary?.pendingSubmissions ?? 0}</strong></Card>
      </div>

      <section className="lms-admin__grid">
        <Card className="stack">
          <h2>Create cohort</h2>
          <label className="field"><span className="field__label">Cohort name</span><input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. B4 Term 1 Group A" /></label>
          <label className="field"><span className="field__label">Level</span>
            <select className="input" value={level} onChange={e=>setLevel(e.target.value)}>
              {['B1','B2','B3','B4','B5','B6','B7','B8','B9'].map(l=><option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label className="field"><span className="field__label">Term</span><input className="input" value={term} onChange={e=>setTerm(e.target.value)} /></label>
          <Button onClick={() => void createCohort()}>Create cohort</Button>
          {message ? <p className="muted" role="status">{message}</p> : null}
        </Card>

        <Card className="stack">
          <h2>Cohorts</h2>
          {cohorts.length === 0 ? <p className="muted">No cohorts yet. Create one to group learners by class/term.</p> : (
            <div className="table-wrap"><table className="table"><thead><tr><th>Name</th><th>Level</th><th>Term</th><th>Learners</th></tr></thead><tbody>
              {cohorts.map(c => <tr key={c.id}><td>{c.name}</td><td>{c.level}</td><td>{c.term || '—'}</td><td>{c.learner_count}</td></tr>)}
            </tbody></table></div>
          )}
        </Card>
      </section>

      <section className="lms-admin__grid">
        <Card className="stack">
          <h2>Learners</h2>
          {learners.length === 0 ? <p className="muted">No learner profiles synced yet. Learners use profiles on device; sign in and save family to cloud to manage them here.</p> : (
            <div className="table-wrap"><table className="table"><thead><tr><th>Nickname</th><th>Class</th></tr></thead><tbody>
              {learners.map(l => <tr key={l.id}><td>{l.nickname}</td><td>{l.class_id}</td></tr>)}
            </tbody></table></div>
          )}
        </Card>

        <Card className="stack">
          <h2>Grading queue</h2>
          {queue.length === 0 ? <p className="muted">No pending submissions. Open-ended work submitted by learners will appear here for review.</p> : (
            <ul className="lms-admin__list">{queue.map((item) => <li key={item.id}><strong>{item.nickname}</strong> — {item.lesson_id} <span className="subtle">({item.status})</span></li>)}</ul>
          )}
        </Card>
      </section>
    </div>
  )
}
