import { useEffect, useState } from 'react'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { useAuth } from '../../lib/auth/context'
import { expansionCall } from '../../lib/expansion/client'
import './expansion.css'
type Child = { practice: { completed: number; mastered: number; total: number; updated_at: string } | null; nickname: string; classId: string; progress: { title: string; score: number; submitted_at: string; reviewed_at: string | null; feedback: string }[] }
export function GuardianView() {
  const { parent, ready, signOut } = useAuth()
  const [children, setChildren] = useState<Child[]>([])
  const [message, setMessage] = useState('Loading linked learners…')
  useEffect(() => {
    let active = true
    if (parent) void expansionCall<{ children: Child[] }>('guardians').then(d => { if (active) { setChildren(d.children); setMessage(d.children.length ? '' : 'No learners are linked yet. Ask an administrator to link your account.') } }).catch(e => { if (active) setMessage(e.message) })
    return () => { active = false }
  }, [parent])
  if (!ready) return <div className="page">Checking your account…</div>
  if (!parent) return <div className="page stack"><h1>Guardian view</h1><p>Sign in with your administrator-provided guardian email and password.</p><ButtonLink to="/signin">Sign in</ButtonLink></div>
  return <div className="page expansion stack"><PageHeader eyebrow="Private · read only" title="Your learner’s progress" subtitle="Only learners linked to your account are shown. Assessment results are distinct from everyday lesson practice." />
    <Button variant="secondary" onClick={() => void signOut()}>Sign out</Button>
    {message && <p role="status">{message}</p>}
    <div className="expansion__grid">{children.map((child, i) => <Card className="stack" key={i}><h2>{child.nickname}</h2><p>{child.classId}</p>{child.practice ? <p>{child.practice.completed} / {child.practice.total} checked lessons completed · {child.practice.mastered} mastered. Device-reported practice, last synced {new Date(child.practice.updated_at).toLocaleDateString()}.</p> : <p>No practice summary synced yet.</p>}<p>{child.progress.length} submitted assessments · {child.progress.filter(p => p.reviewed_at).length} teacher reviewed</p>
      {!child.progress.length && <p>No assessment results yet.</p>}
      {child.progress.map((p, j) => <div className="expansion__result" key={j}><h3>{p.title}</h3><p>{p.score}% · {p.reviewed_at ? 'Teacher reviewed' : 'Awaiting review'}</p><p>{new Date(p.submitted_at).toLocaleDateString()}</p>{p.reviewed_at && <p>{p.feedback}</p>}</div>)}
    </Card>)}</div></div>
}
