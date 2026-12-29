import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/card'
import { Icon, type IconName } from '../../components/icon'
import { useToast } from '../../components/toast'
import { CLASS_IDS, CLASS_LABELS, type ClassId } from '../../content/classes'
import { useAuth } from '../../lib/auth/context'
import {
  assignPupil,
  decidePupil,
  getAdminClasses,
  getAdminPupils,
  type ApprovedPupil,
  type PendingPupil,
  type SchoolClass,
} from '../../lib/pupil/client'
import { Tabs as PupilTabs } from '../../components/tabs'
import { useCatalog } from '../../lib/storage/hooks'
import { db } from '../../lib/db'
import { listActivity } from '../../lib/storage/activity'
import { ParentArea } from '../parent/parent-area'
import { AssignmentsPanel } from '../parent/assignments-panel'
import { AdminSettings } from './admin-settings'
import { LmsAdmin } from '../lms/lms-admin'
import { HealthPanel } from './health-panel'
import { CurriculumPanel } from './curriculum-panel'
import { ExpansionAdmin } from '../expansion/admin'
import { useProfile } from '../../lib/profile-context'
import './admin.css'

function classLevelLabel(level: string): string {
  return CLASS_LABELS[level as ClassId] ?? level
}

const ADMIN_NAV: { id: string; label: string; icon: IconName }[] = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'pupils', label: 'Learners', icon: 'user' },
  { id: 'classes', label: 'Classes', icon: 'layers' },
  { id: 'content', label: 'Content', icon: 'book' },
  { id: 'assignments', label: 'Assignments', icon: 'target' },
  { id: 'reports', label: 'Reports', icon: 'chart' },
  { id: 'parentLinks', label: 'Parent links', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'sliders' },
]

const GOAL_LABELS: Record<string, string> = {
  'catch-up': 'Catch up on topics I missed',
  practice: 'Practise and get better',
  'get-ahead': 'Get ahead of my class',
  explore: 'Explore and learn new things',
}

function goalLabel(goal: string): string {
  return GOAL_LABELS[goal] ?? goal
}

function formatDate(value?: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function AdminPage() {
  const { parent, signOut } = useAuth()
  const toast = useToast()
  const { entries } = useCatalog()
  const { profiles } = useProfile()
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState(() => searchParams.get('tab') || 'overview')
  const [pupilFilter, setPupilFilter] = useState<'pending' | 'approved' | 'declined'>('pending')
  const [pupilQuery, setPupilQuery] = useState('')
  const [summary, setSummary] = useState<{ learners: number; cohorts: number; assignments: number; pendingSubmissions: number } | null>(null)
  const [pending, setPending] = useState<PendingPupil[]>([])
  const [approved, setApproved] = useState<ApprovedPupil[]>([])
  const [declined, setDeclined] = useState<PendingPupil[]>([])
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [assignments, setAssignments] = useState<Record<string, { level: string; classId: string }>>({})
  const [pupilsLoading, setPupilsLoading] = useState(true)
  const [pupilsError, setPupilsError] = useState('')
  const [busyPupilId, setBusyPupilId] = useState<string | null>(null)
  const [learnerStats, setLearnerStats] = useState<Record<string, { xp: number; activeMs: number; completed: number; total: number }>>({})

  useEffect(() => {
    if (!parent) return
    void fetch('/api/lms/analytics', { credentials: 'same-origin' }).then(r => r.json()).then((d) => { if (d?.ok) setSummary(d.summary) }).catch(() => {})
  }, [parent])

  useEffect(() => {
    if (!parent) return
    void getAdminPupils().then((res) => {
      setPupilsLoading(false)
      if (!res.ok) {
        setPupilsError(res.error)
        return
      }
      setPupilsError('')
      setPending(res.pending)
      setApproved(res.approved)
      setDeclined(res.declined ?? [])
    })
    void getAdminClasses().then((res) => {
      if (res.ok) setClasses(res.classes)
    })
  }, [parent])

  const drafts = useMemo(() => entries.filter((e) => e.status === 'draft').slice(0, 8), [entries])

  useEffect(() => {
    if (!profiles || profiles.length === 0) return
    let cancelled = false
    void (async () => {
      const next: Record<string, { xp: number; activeMs: number; completed: number; total: number }> = {}
      const totalLessons = entries.length || 1
      for (const p of profiles) {
        const days = await listActivity(p.id)
        const xp = days.reduce((s, d) => s + (d.xp || 0), 0)
        const activeMs = days.reduce((s, d) => s + (d.activeMs || 0), 0)
        const completed = await db.progress.where('profileId').equals(p.id).filter((r) => !!r.completed).count()
        next[p.id] = { xp, activeMs, completed, total: totalLessons }
      }
      if (!cancelled) setLearnerStats(next)
    })()
    return () => { cancelled = true }
  }, [profiles, entries])

  async function onDecide(pupil: PendingPupil, action: 'approve' | 'decline') {
    setBusyPupilId(pupil.id)
    const res = await decidePupil(pupil.id, action)
    setBusyPupilId(null)
    if (!res.ok) {
      toast.push(res.error, 'error')
      return
    }
    setPending((rows) => rows.filter((row) => row.id !== pupil.id))
    if (action === 'approve') {
      setApproved((rows) => [{
        id: pupil.id,
        fullName: pupil.fullName,
        username: pupil.username,
        classId: pupil.classId,
        className: pupil.className,
        classLevel: pupil.classLevel,
        level: pupil.level,
        subjects: pupil.subjects,
        goal: pupil.goal,
        approvedAt: new Date().toISOString(),
        lastLoginAt: null,
      }, ...rows])
      toast.push(`${pupil.fullName} approved.`, 'success')
    } else {
      setDeclined((rows) => [{ ...pupil, createdAt: new Date().toISOString() }, ...rows])
      toast.push(`${pupil.fullName} declined.`, 'info')
    }
  }

  async function onAssign(pupil: ApprovedPupil) {
    const choice = assignments[pupil.id]
    if (!choice) return
    setBusyPupilId(pupil.id)
    const res = await assignPupil(pupil.id, { level: choice.level, classId: choice.classId })
    setBusyPupilId(null)
    if (!res.ok) {
      toast.push(res.error, 'error')
      return
    }
    setApproved((rows) => rows.map((row) => row.id === pupil.id
      ? { ...row, level: res.level, classId: res.classId, classLevel: res.level, className: classes.find((c) => c.id === res.classId)?.name ?? 'No class assigned' }
      : row))
    toast.push(`${pupil.fullName} updated.`, 'success')
  }

  if (!parent || parent.role === 'guardian') {
    return (
      <main id="main" className="page stack">
        <p className="eyebrow">Admin</p>
        <h1>Admin</h1>
        <Card className="stack">
          <p className="muted">Sign in to manage pupils, classes, content, and reports.</p>
          <Link className="btn btn--primary" to="/signin">Admin sign in</Link>
        </Card>
      </main>
    )
  }

  const currentSection = ADMIN_NAV.find((item) => item.id === tab) ?? ADMIN_NAV[0]
  const showExpansions = true

  return (
    <main id="main" className="admin-shell">
      <aside className="admin-side">
        <Link className="brand admin-side__brand" to="/admin" aria-label="Study Portal admin">
          <span className="brand__mark" aria-hidden="true">S</span>
          <span className="brand__word">Study<span className="brand__word-accent">Portal</span></span>
        </Link>
        <p className="admin-side__label">Workspace</p>
        <nav className="admin-side__nav" aria-label="Admin sections">
          {ADMIN_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-side__link${tab === item.id ? ' is-active' : ''}`}
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => setTab(item.id)}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.id === 'pupils' && pending.length > 0 ? <span className="pill pill--accent admin-side__badge">{pending.length}</span> : null}
            </button>
          ))}
        </nav>
        <div className="admin-side__footer">
          {showExpansions ? (
            <Link to="/admin/expansions" className="btn btn--secondary btn--sm admin-side__wide">Assessments & guardian access</Link>
          ) : null}
          <p className="admin-side__email">{parent.email}</p>
          <button className="btn btn--ghost btn--sm admin-side__wide" type="button" onClick={() => void signOut().then(() => window.location.assign('/signin'))}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-top">
          <div>
            <p className="eyebrow">Admin console</p>
            <h1>{currentSection.label}</h1>
            <p className="muted">Signed in as {parent.email} · Primary (B1–B6) → JHS (B7–B9) → SHS 1–3</p>
          </div>
          <div className="admin-top__pills">
            <span className="pill pill--brand">Learners {summary?.learners ?? '—'}</span>
            <span className="pill pill--accent">Pending {pending.length}</span>
          </div>
        </header>

        <div className="admin-body">
      {tab === 'overview' && (
        <div className="stack">
          <div className="admin-kpis">
            <Card><p className="eyebrow">Pending approvals</p><p className="hero__goal-count">{pending.length}</p><p className="subtle">{pending.length === 0 ? 'No pending requests' : 'Waiting for you'}</p></Card>
            <Card><p className="eyebrow">Learners</p><p className="hero__goal-count">{summary?.learners ?? (profiles ?? []).length}</p></Card>
            <Card><p className="eyebrow">Total XP</p><p className="hero__goal-count">{Object.values(learnerStats).reduce((s, v) => s + v.xp, 0)}</p></Card>
            <Card><p className="eyebrow">Hours spent</p><p className="hero__goal-count">{(Object.values(learnerStats).reduce((s, v) => s + v.activeMs, 0) / 3600000).toFixed(1)}</p></Card>
            <Card><p className="eyebrow">Drafts to review</p><p className="hero__goal-count">{drafts.length}</p></Card>
            <Card><p className="eyebrow">Needs review</p><p className="hero__goal-count">{summary?.pendingSubmissions ?? 0}</p></Card>
          </div>
          <div className="admin-grid">
            <Card className="stack">
              <h2 className="card__title">To-do list</h2>
              <ul className="stack" style={{ gap: 8 }}>
                {pending.length > 0 && <li className="admin-list-row"><span>Pending approvals</span><span className="pill pill--warn">{pending.length}</span></li>}
                {drafts.length > 0 && <li className="admin-list-row"><span>Drafts to review</span><span className="pill pill--warn">{drafts.length}</span></li>}
                {(summary?.pendingSubmissions ?? 0) > 0 && <li className="admin-list-row"><span>Submissions to review</span><span className="pill pill--warn">{summary?.pendingSubmissions}</span></li>}
                {pending.length === 0 && drafts.length === 0 && (summary?.pendingSubmissions ?? 0) === 0 && <li className="muted">Nothing to do right now.</li>}
              </ul>
              <button className="btn btn--secondary btn--sm" type="button" onClick={() => setTab('pupils')}>Review learners</button>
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
          <Card className="stack">
            <h2 className="card__title">Leaderboard (by XP)</h2>
            {(profiles ?? []).length === 0 ? <p className="muted">No learners yet.</p> : (
              <ol className="stack" style={{ gap: 6, paddingLeft: 18 }}>
                {[...(profiles ?? [])]
                  .sort((a, b) => (learnerStats[b.id]?.xp ?? 0) - (learnerStats[a.id]?.xp ?? 0))
                  .slice(0, 8)
                  .map((p) => (
                    <li key={p.id} className="admin-list-row">
                      <span>{p.nickname}</span>
                      <span className="pill">{learnerStats[p.id]?.xp ?? 0} XP</span>
                    </li>
                  ))}
              </ol>
            )}
          </Card>
          <Card className="stack">
            <h2 className="card__title">Point progress</h2>
            {(profiles ?? []).length === 0 ? <p className="muted">No learners yet.</p> : (
              <ul className="stack" style={{ gap: 10 }}>
                {[...(profiles ?? [])]
                  .sort((a, b) => a.nickname.localeCompare(b.nickname))
                  .slice(0, 12)
                  .map((p) => {
                    const s = learnerStats[p.id]
                    const pct = s && s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0
                    return (
                      <li key={p.id} className="stack" style={{ gap: 4 }}>
                        <div className="admin-list-row"><span>{p.nickname}</span><span className="muted">{s?.completed ?? 0}/{s?.total ?? 0} lessons · {pct}%</span></div>
                        <div style={{ height: 6, background: 'var(--surface-2)', borderRadius: 999 }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: 'var(--brand)', borderRadius: 999 }} />
                        </div>
                      </li>
                    )
                  })}
              </ul>
            )}
          </Card>
        </div>
      )}

      {tab === 'pupils' && (
        <div className="stack">
          <Card className="stack">
            <h2 className="card__title">Learner approvals</h2>
            <p className="muted">Learners create their own account and answer a few questions — no class code needed. Review their requests below and approve them before they can sign in.</p>
            <div className="admin-kpis">
              <Card><p className="eyebrow">Waiting</p><p className="hero__goal-count">{pending.length}</p></Card>
              <Card><p className="eyebrow">Approved</p><p className="hero__goal-count">{approved.length}</p></Card>
              <Card><p className="eyebrow">Declined</p><p className="hero__goal-count">{declined.length}</p></Card>
            </div>
          </Card>

          <Card className="stack">
            <PupilTabs
              label="Learner status"
              idPrefix="pupil-status"
              value={pupilFilter}
              onChange={(value) => setPupilFilter(value as 'pending' | 'approved' | 'declined')}
              tabs={[
                { id: 'pending', label: 'Pending', badge: <span className="pill pill--accent">{pending.length}</span> },
                { id: 'approved', label: 'Approved', badge: <span className="pill pill--success">{approved.length}</span> },
                { id: 'declined', label: 'Declined', badge: <span className="pill pill--warn">{declined.length}</span> },
              ]}
            />
            <div className="field" style={{ maxWidth: 360 }}>
              <label htmlFor="pupilSearch">Search by name or username</label>
              <input
                id="pupilSearch"
                className="input"
                value={pupilQuery}
                onChange={(event) => setPupilQuery(event.target.value)}
                placeholder="e.g. Ama or ama.m"
              />
            </div>
            {pupilsLoading ? <p className="muted">Loading requests...</p> : null}
            {pupilsError ? <p className="field__error" role="alert">{pupilsError}</p> : null}

            {pupilFilter === 'pending' && (
              <>
                {!pupilsLoading && !pupilsError && pending.length === 0 ? (
                  <p className="muted">No pupils waiting for approval. Requests appear here when a learner creates an account.</p>
                ) : null}
                {(() => {
                  const q = pupilQuery.trim().toLowerCase()
                  const rows = pending.filter((p) => !q || p.fullName.toLowerCase().includes(q) || p.username.toLowerCase().includes(q))
                  if (rows.length === 0 && pending.length > 0) return <p className="muted">No matching pending requests.</p>
                  return (
                    <ul className="stack" style={{ gap: 12 }}>
                      {rows.map((p) => (
                        <li key={p.id} className="admin-list-row">
                          <div>
                            <strong>{p.fullName}</strong>
                            <div className="subtle">{classLevelLabel(p.level || p.classLevel)} · @{p.username} · {formatDate(p.createdAt)}</div>
                            <div className="subtle">Subjects: {p.subjects.length ? p.subjects.join(', ') : 'Not chosen'}{p.goal ? ` · Goal: ${goalLabel(p.goal)}` : ''}</div>
                            {p.guardianConsented ? null : <div className="subtle">Guardian consent not recorded yet</div>}
                          </div>
                          <div className="row">
                            <button
                              className="btn btn--primary btn--sm"
                              type="button"
                              disabled={busyPupilId === p.id || !p.guardianConsented}
                              onClick={() => void onDecide(p, 'approve')}
                            >
                              {busyPupilId === p.id ? 'Saving...' : 'Approve'}
                            </button>
                            <button
                              className="btn btn--secondary btn--sm"
                              type="button"
                              disabled={busyPupilId === p.id}
                              onClick={() => void onDecide(p, 'decline')}
                            >
                              Decline
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )
                })()}
              </>
            )}

            {pupilFilter === 'approved' && (
              approved.length === 0 ? (
                <p className="muted">No learners approved yet.</p>
              ) : (
                <ul className="stack" style={{ gap: 8 }}>
                  {approved.filter((p) => !pupilQuery.trim() || p.fullName.toLowerCase().includes(pupilQuery.trim().toLowerCase()) || p.username.toLowerCase().includes(pupilQuery.trim().toLowerCase())).map((p) => {
                    const current = assignments[p.id] ?? { level: p.level || p.classLevel || 'B4', classId: p.classId ?? '' }
                    return (
                      <li key={p.id} className="admin-list-row">
                        <div>
                          <strong>{p.fullName}</strong>
                          <div className="subtle">{classLevelLabel(p.level || p.classLevel)} · @{p.username}{p.className && p.classId ? ` · ${p.className}` : ''}{p.lastLoginAt ? ` · Last sign-in ${formatDate(p.lastLoginAt)}` : ''}</div>
                        </div>
                        <div className="row" style={{ flexWrap: 'wrap', alignItems: 'flex-end', gap: 8 }}>
                          <div className="field" style={{ margin: 0 }}>
                            <label htmlFor={`level-${p.id}`}>Level</label>
                            <select
                              id={`level-${p.id}`}
                              className="select"
                              value={current.level}
                              onChange={(event) => setAssignments((prev) => ({ ...prev, [p.id]: { ...current, level: event.target.value } }))}
                            >
                              {CLASS_IDS.map((level) => <option key={level} value={level}>{CLASS_LABELS[level]}</option>)}
                            </select>
                          </div>
                          <div className="field" style={{ margin: 0 }}>
                            <label htmlFor={`class-${p.id}`}>Class (optional)</label>
                            <select
                              id={`class-${p.id}`}
                              className="select"
                              value={current.classId}
                              onChange={(event) => setAssignments((prev) => ({ ...prev, [p.id]: { ...current, classId: event.target.value } }))}
                            >
                              <option value="">No class assigned</option>
                              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                          </div>
                          <button
                            className="btn btn--secondary btn--sm"
                            type="button"
                            disabled={busyPupilId === p.id || (current.level === (p.level || p.classLevel || 'B4') && current.classId === (p.classId ?? ''))}
                            onClick={() => void onAssign(p)}
                          >
                            {busyPupilId === p.id ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )
            )}

            {pupilFilter === 'declined' && (
              declined.length === 0 ? (
                <p className="muted">No declined requests.</p>
              ) : (
                <ul className="stack" style={{ gap: 8 }}>
                  {declined.map((p) => (
                    <li key={p.id} className="admin-list-row">
                      <div>
                        <strong>{p.fullName}</strong>
                        <div className="subtle">{classLevelLabel(p.level || p.classLevel)} · @{p.username} · {formatDate(p.createdAt)}</div>
                      </div>
                      <span className="pill pill--warn">Declined</span>
                    </li>
                  ))}
                </ul>
              )
            )}
          </Card>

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
            <p className="muted">Review drafts, edit lessons, and mark lessons as checked before learners see them.</p>
          </Card>
          <CurriculumPanel />
          <ParentArea />
        </div>
      )}

      {tab === 'assignments' && (
        <div className="stack">
          <Card className="stack">
            <h2 className="card__title">Assignments</h2>
            <p className="muted">Assign lessons to learners and track completion.</p>
          </Card>
          <AssignmentsPanel profiles={profiles ?? []} entries={entries} signedIn={!!parent} />
        </div>
      )}

      {tab === 'parentLinks' && (
        <div className="stack">
          <Card className="stack">
            <h2 className="card__title">Parent links</h2>
            <p className="muted">Link guardian accounts and manage read-only access (requires Neon).</p>
          </Card>
          <ExpansionAdmin />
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
            <p className="muted">Account and app setup, appearance, backups, and cloud sync.</p>
          </Card>
          <AdminSettings />
          <HealthPanel />
        </div>
      )}
        </div>
      </div>
    </main>
  )
}
