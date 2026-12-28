import { useEffect, useState } from 'react'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { useAuth } from '../../lib/auth/context'
import './lms-admin.css'

type Cohort = { id: string; name: string; level: string; term: string; academic_year: string; learner_count: number }
type Learner = { id: string; nickname: string; class_id: string }
type QueueItem = { id: string; nickname: string; lesson_id: string; status: string; note?: string }

export function LmsAdmin() {
  const { parent } = useAuth()
  const [cohorts, setCohorts] = useState<Cohort[]>([])
  const [learners, setLearners] = useState<Learner[]>([])
  const [summary, setSummary] = useState<{ learners: number; cohorts: number; assignments: number; pendingSubmissions: number } | null>(null)
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [name, setName] = useState('')
  const [level, setLevel] = useState('B4')
  const [term, setTerm] = useState('Term 1')
  const [message, setMessage] = useState('')
  const [enrollCohort, setEnrollCohort] = useState('')
  const [enrollLearner, setEnrollLearner] = useState('')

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

  useEffect(() => {
    void (async () => { await load() })()
  }, [])

  async function createCohort() {
    setMessage('')
    const res = await fetch('/api/lms/cohorts', { method:'POST', credentials:'same-origin', headers:{'content-type':'application/json'}, body: JSON.stringify({ action:'create', name, level, term, academicYear:'2026/2027' }) })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.ok) { setMessage(data.error || 'Could not create cohort'); return }
    setName(''); setMessage('Cohort created.'); await load()
  }

  async function enroll() {
    if (!enrollCohort || !enrollLearner) { setMessage('Select a cohort and learner.'); return }
    const res = await fetch('/api/lms/cohorts', { method:'POST', credentials:'same-origin', headers:{'content-type':'application/json'}, body: JSON.stringify({ action:'enroll', cohortId: enrollCohort, childProfileId: enrollLearner }) })
    const data = await res.json().catch(() => ({}))
    setMessage(res.ok && data.ok ? 'Learner enrolled.' : (data.error || 'Could not enroll learner.'))
    await load()
  }

  async function review(id: string, status: 'approved' | 'needs_changes') {
    await fetch('/api/lms/review-queue', { method:'POST', credentials:'same-origin', headers:{'content-type':'application/json'}, body: JSON.stringify({ id, status, feedback: status === 'approved' ? 'Good work.' : 'Please try again with more detail.' }) })
    await load()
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
        <div className="row">
          <ButtonLink to="/curriculum" variant="secondary">Curriculum plan</ButtonLink>
          <ButtonLink to="/parent" variant="ghost">Parent area</ButtonLink>
        </div>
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
          <h2>Enroll learner</h2>
          <label className="field"><span className="field__label">Cohort</span>
            <select className="input" value={enrollCohort} onChange={e=>setEnrollCohort(e.target.value)}>
              <option value="">Select cohort</option>
              {cohorts.map(c => <option key={c.id} value={c.id}>{c.name} ({c.level})</option>)}
            </select>
          </label>
          <label className="field"><span className="field__label">Learner</span>
            <select className="input" value={enrollLearner} onChange={e=>setEnrollLearner(e.target.value)}>
              <option value="">Select learner</option>
              {learners.map(l => <option key={l.id} value={l.id}>{l.nickname} ({l.class_id})</option>)}
            </select>
          </label>
          <Button variant="secondary" onClick={() => void enroll()}>Enroll learner</Button>
          <p className="subtle">Learners appear after they are saved in the cloud-synced family profile.</p>
        </Card>
      </section>

      <section className="lms-admin__grid">
        <Card className="stack">
          <h2>Cohorts</h2>
          {cohorts.length === 0 ? <p className="muted">No cohorts yet. Create one to group learners by class/term.</p> : (
            <div className="table-wrap"><table className="table"><thead><tr><th>Name</th><th>Level</th><th>Term</th><th>Learners</th></tr></thead><tbody>
              {cohorts.map(c => <tr key={c.id}><td>{c.name}</td><td>{c.level}</td><td>{c.term || '—'}</td><td>{c.learner_count}</td></tr>)}
            </tbody></table></div>
          )}
        </Card>

        <Card className="stack">
          <h2>Grading queue</h2>
          {queue.length === 0 ? <p className="muted">No pending submissions. Open-ended work submitted by learners will appear here for review.</p> : (
            <div className="table-wrap"><table className="table"><thead><tr><th>Learner</th><th>Lesson</th><th>Status</th><th>Action</th></tr></thead><tbody>
              {queue.map((item) => (
                <tr key={item.id}>
                  <td>{item.nickname}</td><td>{item.lesson_id}</td><td>{item.status}</td>
                  <td className="row">
                    <Button size="sm" onClick={() => void review(item.id,'approved')}>Approve</Button>
                    <Button size="sm" variant="secondary" onClick={() => void review(item.id,'needs_changes')}>Needs changes</Button>
                  </td>
                </tr>
              ))}
            </tbody></table></div>
          )}
        </Card>
      </section>
    </div>
  )
}
