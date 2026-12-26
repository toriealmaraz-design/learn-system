import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { Tabs } from '../../components/tabs'
import { useAuth } from '../../lib/auth/context'
import { useCatalog } from '../../lib/storage/hooks'
import { ParentArea } from '../parent/parent-area'
import { LmsAdmin } from '../lms/lms-admin'
import './admin.css'

type PendingApproval = { id: string; name: string; className: string; username: string }
const MOCK_PENDING: PendingApproval[] = import.meta.env.DEV ? [
  { id: 'p1', name: 'Ama Mensah', className: 'Basic 4', username: 'ama.m' },
  { id: 'p2', name: 'Kojo Asante', className: 'Basic 7', username: 'kojo.a' },
] : []

export function AdminPage() {
  const { parent } = useAuth()
  const { entries } = useCatalog()
  const [tab, setTab] = useState('overview')
  const [summary, setSummary] = useState<{ learners: number; cohorts: number; assignments: number; pendingSubmissions: number } | null>(null)
  const [pending, setPending] = useState<PendingApproval[]>(MOCK_PENDING)

  useEffect(() => {
    if (!parent) return
    void fetch('/api/lms/analytics', { credentials: 'same-origin' }).then(r => r.json()).then((d) => { if (d?.ok) setSummary(d.summary) }).catch(() => {})
  }, [parent])

  const drafts = useMemo(() => entries.filter((e) => e.status === 'draft').slice(0, 8), [entries])

  if (!parent) {
    return (
      <main id="main" className="page stack">
        <p className="eyebrow">Admin</p>
        <h1>Admin</h1>
        <Card className="stack">
          <p className="muted">Sign in to manage pupils, classes, content, and reports.</p>
          <Link className="btn btn--primary" to="/admin/signin">Admin sign in</Link>
        </Card>
      </main>
    )
  }

  return (
    <main id="main" className="page stack admin-page">
      <div className="admin-page__head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Admin console</h1>
          <p className="muted">Signed in as {parent.email}</p>
        </div>
      </div>

      <Tabs
        label="Admin sections"
        idPrefix="admin"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'pupils', label: 'Pupils' },
          { id: 'classes', label: 'Classes' },
          { id: 'content', label: 'Content' },
          { id: 'reports', label: 'Reports' },
          { id: 'settings', label: 'Settings' },
        ]}
      />

      {tab === 'overview' && (
        <div className="stack">
          <div className="admin-kpis">
            <Card><p className="eyebrow">Pending approvals</p><p className="hero__goal-count">{pending.length}</p>{import.meta.env.DEV ? <p className="subtle">MOCK in development</p> : <p className="subtle">No pending requests</p>}</Card>
            <Card><p className="eyebrow">Learners</p><p className="hero__goal-count">{summary?.learners ?? '—'}</p></Card>
            <Card><p className="eyebrow">Drafts to review</p><p className="hero__goal-count">{drafts.length}</p></Card>
            <Card><p className="eyebrow">Needs review</p><p className="hero__goal-count">{summary?.pendingSubmissions ?? 0}</p></Card>
          </div>
          <div className="admin-grid">
            <Card className="stack">
              <h2 className="card__title">Pending approvals</h2>
              {pending.length === 0 ? <p className="muted">No pupils waiting for approval.</p> : (
                <ul className="stack" style={{ gap: 12 }}>
                  {pending.map((p) => (
                    <li key={p.id} className="admin-list-row">
                      <div><strong>{p.name}</strong><div className="subtle">{p.className} · @{p.username}</div></div>
                      {import.meta.env.DEV ? <div className="row"><button className="btn btn--primary btn--sm" type="button" onClick={() => setPending((x) => x.filter(i => i.id !== p.id))}>Approve</button><button className="btn btn--secondary btn--sm" type="button" onClick={() => setPending((x) => x.filter(i => i.id !== p.id))}>Decline</button></div> : null}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card className="stack">
              <h2 className="card__title">Drafts to review</h2>
              {drafts.length === 0 ? <p className="muted">No drafts waiting.</p> : (
                <ul className="stack" style={{ gap: 8 }}>
                  {drafts.map((d) => <li key={d.id} className="admin-list-row"><span>{d.title}</span><span className="pill pill--warn">Draft</span></li>)}
                </ul>
              )}
              <button className="btn btn--secondary btn--sm" type="button" onClick={() => setTab('content')}>Go to content</button>
            </Card>
          </div>
        </div>
      )}

      {tab === 'pupils' && (
        <div className="stack">
          <Card className="stack">
            <h2 className="card__title">Pupils</h2>
            <p className="muted">Manage learner profiles, sync, and backups. (Existing parent tools below.)</p>
          </Card>
          <ParentArea />
        </div>
      )}

      {tab === 'classes' && (
        <div className="stack">
          <Card className="stack">
            <h2 className="card__title">Classes</h2>
            <p className="muted">Create cohorts and enrol learners. (Existing LMS tools below.)</p>
          </Card>
          <LmsAdmin />
        </div>
      )}

      {tab === 'content' && (
        <div className="stack">
          <Card className="stack">
            <h2 className="card__title">Content</h2>
            <p className="muted">Review drafts, edit lessons, and mark lessons as checked before pupils see them.</p>
          </Card>
          <ParentArea />
        </div>
      )}

      {tab === 'reports' && (
        <div className="stack">
          <Card className="stack">
            <h2 className="card__title">Reports</h2>
            <p className="muted">Learner and class progress summary.</p>
            <div className="admin-kpis">
              <Card><p className="eyebrow">Learners</p><p className="hero__goal-count">{summary?.learners ?? '—'}</p></Card>
              <Card><p className="eyebrow">Cohorts</p><p className="hero__goal-count">{summary?.cohorts ?? '—'}</p></Card>
              <Card><p className="eyebrow">Assignments</p><p className="hero__goal-count">{summary?.assignments ?? '—'}</p></Card>
              <Card><p className="eyebrow">Pending submissions</p><p className="hero__goal-count">{summary?.pendingSubmissions ?? '—'}</p></Card>
            </div>
          </Card>
          <LmsAdmin />
        </div>
      )}

      {tab === 'settings' && (
        <div className="stack">
          <Card className="stack">
            <h2 className="card__title">Settings</h2>
            <p className="muted">Account and school setup. Use the tools below for account/password and backup controls.</p>
            <div className="row">
              <Link className="btn btn--secondary" to="/admin/signin">Admin sign-in page</Link>
            </div>
          </Card>
          <ParentArea />
        </div>
      )}
    </main>
  )
}
