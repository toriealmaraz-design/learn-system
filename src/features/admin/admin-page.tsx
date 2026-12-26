import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { Tabs } from '../../components/tabs'
import { useToast } from '../../components/toast'
import { CLASS_IDS, CLASS_LABELS, type ClassId } from '../../content/classes'
import { useAuth } from '../../lib/auth/context'
import {
  createSchoolClass,
  decidePupil,
  getAdminClasses,
  getAdminPupils,
  type ApprovedPupil,
  type PendingPupil,
  type SchoolClass,
} from '../../lib/pupil/client'
import { useCatalog } from '../../lib/storage/hooks'
import { ParentArea } from '../parent/parent-area'
import { LmsAdmin } from '../lms/lms-admin'
import './admin.css'

function classLevelLabel(level: string): string {
  return CLASS_LABELS[level as ClassId] ?? level
}

export function AdminPage() {
  const { parent } = useAuth()
  const toast = useToast()
  const { entries } = useCatalog()
  const [tab, setTab] = useState('overview')
  const [summary, setSummary] = useState<{ learners: number; cohorts: number; assignments: number; pendingSubmissions: number } | null>(null)
  const [pending, setPending] = useState<PendingPupil[]>([])
  const [approved, setApproved] = useState<ApprovedPupil[]>([])
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [pupilsLoading, setPupilsLoading] = useState(true)
  const [pupilsError, setPupilsError] = useState('')
  const [busyPupilId, setBusyPupilId] = useState<string | null>(null)
  const [newClassName, setNewClassName] = useState('')
  const [newClassLevel, setNewClassLevel] = useState<ClassId>('B4')
  const [creatingClass, setCreatingClass] = useState(false)
  const [classesError, setClassesError] = useState('')

  useEffect(() => {
    if (!parent) return
    void fetch('/api/lms/analytics', { credentials: 'same-origin' }).then(r => r.json()).then((d) => { if (d?.ok) setSummary(d.summary) }).catch(() => {})
  }, [parent])

  const refreshClasses = useCallback(async () => {
    const res = await getAdminClasses()
    if (res.ok) setClasses(res.classes)
  }, [])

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
    })
    void getAdminClasses().then((res) => {
      if (res.ok) setClasses(res.classes)
    })
  }, [parent])

  const drafts = useMemo(() => entries.filter((e) => e.status === 'draft').slice(0, 8), [entries])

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
        approvedAt: new Date().toISOString(),
        lastLoginAt: null,
      }, ...rows])
      toast.push(`${pupil.fullName} approved.`, 'success')
    } else {
      toast.push(`${pupil.fullName} declined.`, 'info')
    }
    void refreshClasses()
  }

  async function onCreateClass(event: FormEvent) {
    event.preventDefault()
    setClassesError('')
    if (!newClassName.trim()) {
      setClassesError('Enter a class name.')
      return
    }
    setCreatingClass(true)
    const res = await createSchoolClass(newClassName.trim(), newClassLevel)
    setCreatingClass(false)
    if (!res.ok) {
      setClassesError(res.error)
      return
    }
    setClasses(res.classes)
    setNewClassName('')
    toast.push(`Class created. Join code: ${res.joinCode}`, 'success')
  }

  async function copyJoinCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      toast.push(`Copied ${code}`, 'success')
    } catch {
      toast.push('Could not copy. Write the code down instead.', 'error')
    }
  }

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
          {
            id: 'pupils',
            label: 'Pupils',
            badge: pending.length > 0 ? <span className="pill pill--accent">{pending.length}</span> : undefined,
          },
          { id: 'classes', label: 'Classes' },
          { id: 'content', label: 'Content' },
          { id: 'reports', label: 'Reports' },
          { id: 'settings', label: 'Settings' },
        ]}
      />

      {tab === 'overview' && (
        <div className="stack">
          <div className="admin-kpis">
            <Card><p className="eyebrow">Pending approvals</p><p className="hero__goal-count">{pending.length}</p><p className="subtle">{pending.length === 0 ? 'No pending requests' : 'Waiting for you'}</p></Card>
            <Card><p className="eyebrow">Learners</p><p className="hero__goal-count">{summary?.learners ?? '—'}</p></Card>
            <Card><p className="eyebrow">Drafts to review</p><p className="hero__goal-count">{drafts.length}</p></Card>
            <Card><p className="eyebrow">Needs review</p><p className="hero__goal-count">{summary?.pendingSubmissions ?? 0}</p></Card>
          </div>
          <div className="admin-grid">
            <Card className="stack">
              <h2 className="card__title">Pending approvals</h2>
              {pending.length === 0 ? (
                <p className="muted">No pupils waiting for approval.</p>
              ) : (
                <>
                  <p className="muted">
                    {pending.length === 1 ? '1 pupil is waiting for approval.' : `${pending.length} pupils are waiting for approval.`}
                  </p>
                  <button className="btn btn--secondary btn--sm" type="button" onClick={() => setTab('pupils')}>
                    Review pending approvals
                  </button>
                </>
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
            <p className="muted">Create a class, share its join code, and approve pupils before they can sign in. Manage learner profiles, sync, and backups below.</p>
          </Card>

          <Card className="stack">
            <h2 className="card__title">Class join codes</h2>
            <p className="muted">Pupils enter a class code on the join page to send you a request.</p>
            <form className="stack" onSubmit={onCreateClass} noValidate>
              <div className="row" style={{ gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div className="field" style={{ flex: '1 1 220px' }}>
                  <label htmlFor="newClassName">Class name</label>
                  <input
                    id="newClassName"
                    className="input"
                    value={newClassName}
                    onChange={(event) => setNewClassName(event.target.value)}
                    placeholder="e.g. Basic 4 Blue"
                    maxLength={80}
                    required
                  />
                </div>
                <div className="field" style={{ flex: '0 1 160px' }}>
                  <label htmlFor="newClassLevel">Level</label>
                  <select
                    id="newClassLevel"
                    className="select"
                    value={newClassLevel}
                    onChange={(event) => setNewClassLevel(event.target.value as ClassId)}
                  >
                    {CLASS_IDS.map((level) => (
                      <option key={level} value={level}>{CLASS_LABELS[level]}</option>
                    ))}
                  </select>
                </div>
                <button className="btn btn--secondary" type="submit" disabled={creatingClass}>
                  {creatingClass ? 'Creating...' : 'Create class'}
                </button>
              </div>
              {classesError ? <p className="field__error" role="alert">{classesError}</p> : null}
            </form>
            {classes.length === 0 ? (
              <p className="muted">No classes yet. Create one to get a join code.</p>
            ) : (
              <ul className="stack" style={{ gap: 8 }}>
                {classes.map((schoolClass) => (
                  <li key={schoolClass.id} className="admin-list-row">
                    <div>
                      <strong>{schoolClass.name}</strong>
                      <div className="subtle">
                        {classLevelLabel(schoolClass.level)} · {schoolClass.pendingCount} waiting · {schoolClass.approvedCount} approved
                      </div>
                    </div>
                    <div className="row">
                      <code className="pill pill--brand">{schoolClass.joinCode}</code>
                      <button
                        className="btn btn--ghost btn--sm"
                        type="button"
                        aria-label={`Copy join code ${schoolClass.joinCode}`}
                        onClick={() => void copyJoinCode(schoolClass.joinCode)}
                      >
                        Copy
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="stack">
            <h2 className="card__title">Pending learner approvals</h2>
            {pupilsLoading && pending.length === 0 ? <p className="muted">Loading requests...</p> : null}
            {pupilsError ? <p className="field__error" role="alert">{pupilsError}</p> : null}
            {!pupilsLoading && !pupilsError && pending.length === 0 ? (
              <p className="muted">No pupils waiting for approval. Requests appear here when a pupil joins with a class code.</p>
            ) : null}
            {pending.length > 0 ? (
              <>
                <p className="muted">Learners waiting for your approval:</p>
                <ul className="stack" style={{ gap: 12 }}>
                  {pending.map((p) => (
                    <li key={p.id} className="admin-list-row">
                      <div>
                        <strong>{p.fullName}</strong>
                        <div className="subtle">{p.className} · @{p.username}</div>
                        {p.guardianConsented ? null : <div className="subtle">Guardian consent not recorded yet</div>}
                      </div>
                      <div className="row">
                        <button
                          className="btn btn--primary btn--sm"
                          type="button"
                          disabled={busyPupilId === p.id || !p.guardianConsented}
                          onClick={() => void onDecide(p, 'approve')}
                        >
                          Approve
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
              </>
            ) : null}
          </Card>

          <Card className="stack">
            <h2 className="card__title">Approved learners</h2>
            {approved.length === 0 ? (
              <p className="muted">No learners approved yet.</p>
            ) : (
              <ul className="stack" style={{ gap: 8 }}>
                {approved.map((p) => (
                  <li key={p.id} className="admin-list-row">
                    <div>
                      <strong>{p.fullName}</strong>
                      <div className="subtle">{p.className} · @{p.username}</div>
                    </div>
                    <span className="pill pill--success">Approved</span>
                  </li>
                ))}
              </ul>
            )}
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
