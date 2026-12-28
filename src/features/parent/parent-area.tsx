import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { Modal } from '../../components/modal'
import { Tabs } from '../../components/tabs'
import { useToast } from '../../components/toast'
import { subjectById } from '../../content/catalog-meta'
import type { Lesson } from '../../content/schema'
import { useProfile } from '../../lib/profile-context'
import { useAuth } from '../../lib/auth/context'
import { changePassword, deleteAccount } from '../../lib/auth/client'
import {
  backupFileName,
  downloadBackup,
  exportBackup,
  importBackup,
  parseBackupText,
} from '../../lib/storage/backup'
import { useCatalog } from '../../lib/storage/hooks'
import { deleteCustomLesson, saveCustomLesson, setStatusOverride } from '../../lib/storage/lessons'
import { listMaterials, saveMaterial } from '../../lib/storage/materials'
import { saveAppSettings } from '../../lib/storage/settings'
import { deleteCloudBackup, pullFamilyFromCloud, pushFamilyToCloud } from '../../lib/sync/cloud'
import { pullAssignmentsFromCloud, pushAssignmentsToCloud } from '../../lib/sync/assignments'
import { ChildCard } from './child-card'
import { LessonEditor, newLessonTemplate } from './lesson-editor'
import { MaterialStudio, type DraftMaterial } from './material-studio'
import { PinGate, isParentUnlocked, setParentUnlocked } from './pin-gate'
import { AssignmentsPanel } from './assignments-panel'
import './parent.css'

type EditorState = { lesson: Lesson; isNew: boolean; banner?: string }

export function ParentArea() {
  const { appSettings, profile, profiles } = useProfile()
  const { entries, loadLessonById } = useCatalog()
  const toast = useToast()
  const navigate = useNavigate()
  const [unlocked, setUnlocked] = useState(isParentUnlocked)
  const [tab, setTab] = useState('children')
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null)
  const [pendingImport, setPendingImport] = useState<Awaited<ReturnType<typeof parseBackupText>> | null>(null)
  const [backupMessage, setBackupMessage] = useState('')
  const { parent, snapshot, cloudConfigured, refresh: refreshAuth, signOut } = useAuth()
  const [syncBusy, setSyncBusy] = useState<'push' | 'pull' | 'delete' | null>(null)
  const [syncMessage, setSyncMessage] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [deletePassword, setDeletePassword] = useState('')
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function unlock() {
    setParentUnlocked(true)
    setUnlocked(true)
  }

  function lock() {
    setParentUnlocked(false)
    setUnlocked(false)
    navigate(profile ? '/home' : '/')
  }

  const drafts = useMemo(() => entries.filter((entry) => entry.status === 'draft'), [entries])
  const customLessons = useMemo(
    () =>
      entries
        .filter((entry) => entry.source === 'custom')
        .sort((a, b) => a.classId.localeCompare(b.classId) || a.order - b.order),
    [entries],
  )

  if (!unlocked) {
    return (
      <PinGate
        pinHash={appSettings.parentPinHash}
        pinSalt={appSettings.parentPinSalt}
        onUnlock={unlock}
        onCancel={() => navigate(profile ? '/home' : '/')}
      />
    )
  }

  async function approve(lessonId: string, source: 'builtin' | 'custom') {
    if (source === 'builtin') {
      await setStatusOverride(lessonId, 'checked')
      toast.push('Lesson marked as checked. Learners can see it now.', 'success')
      return
    }
    const lesson = await loadLessonById(lessonId)
    if (!lesson) {
      toast.push('That lesson could not be loaded.', 'error')
      return
    }
    await saveCustomLesson({ ...lesson, status: 'checked' })
    toast.push('Lesson marked as checked. Learners can see it now.', 'success')
  }

  async function startEdit(lessonId: string) {
    const lesson = await loadLessonById(lessonId)
    if (lesson) setEditor({ lesson, isNew: false })
  }

  async function startDuplicate(lessonId: string) {
    const lesson = await loadLessonById(lessonId)
    if (lesson) {
      setEditor({
        lesson: {
          ...lesson,
          id: `${lesson.id}-my-version`,
          title: `${lesson.title} (my version)`,
          status: 'draft',
        },
        isNew: true,
      })
    }
  }

  function startNew() {
    const classId = profile?.classId ?? 'B4'
    const subjectId = 'science'
    const orders = entries.filter((entry) => entry.classId === classId && entry.subjectId === subjectId)
    const nextOrder = orders.reduce((largest, entry) => Math.max(largest, entry.order), 0) + 1
    setEditor({ lesson: newLessonTemplate(classId, subjectId, nextOrder), isNew: true })
  }

  async function handleDraftFromMaterial(lesson: Lesson, material: DraftMaterial) {
    const existing = await listMaterials()
    const text = material.text.trim()
    const alreadySaved = existing.some(
      (record) => record.text === text && record.fileName === material.fileName && record.title === material.title,
    )
    if (!alreadySaved) {
      await saveMaterial({
        title: material.title,
        fileName: material.fileName,
        format: material.format,
        text,
      })
    }
    setEditor({
      lesson,
      isNew: true,
      banner:
        'Drafted from your material. Check every reading part and answer, change what you like, then save it. Learners only see it after you mark it checked.',
    })
    setTab('lessons')
    toast.push('Lesson draft ready to check.', 'success')
  }

  function handleOpenImportedLesson(lesson: Lesson) {
    const exists = entries.some((entry) => entry.id === lesson.id)
    setEditor({
      lesson,
      isNew: !exists,
      banner: exists
        ? 'This lesson is already on this device. Saving will replace it.'
        : 'Imported from a lesson file. Check it, then save it to add it to the library.',
    })
    setTab('lessons')
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    await deleteCustomLesson(pendingDelete.id)
    setPendingDelete(null)
    if (editor && editor.lesson.id === pendingDelete.id) setEditor(null)
    toast.push('Lesson deleted.', 'success')
  }

  async function handleExportBackup() {
    const backup = await exportBackup()
    downloadBackup(backup)
    setBackupMessage(`Backup saved as ${backupFileName(backup.exportedAt.slice(0, 10))}. Keep it somewhere safe.`)
  }

  async function handlePickBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setPendingImport(parseBackupText(await file.text()))
  }

  async function confirmImport() {
    if (!pendingImport) return
    if (!pendingImport.ok) {
      setPendingImport(null)
      return
    }
    await importBackup(pendingImport.backup)
    setPendingImport(null)
    setBackupMessage('Backup restored on this device.')
    toast.push('Backup restored.', 'success')
  }

  async function handleCloudPush() {
    if (!parent) return
    setSyncBusy('push'); setSyncMessage('')
    try {
      const result = await pushFamilyToCloud()
      setSyncMessage(result.message)
      if (result.ok) {
        toast.push('Family backup saved to cloud.', 'success')
        await pushAssignmentsToCloud()
        await refreshAuth()
      }
    } catch (e) {
      setSyncMessage(e instanceof Error ? e.message : 'Cloud sync failed.')
    } finally { setSyncBusy(null) }
  }

  async function handleCloudPull() {
    if (!parent) return
    setSyncBusy('pull'); setSyncMessage('')
    try {
      const result = await pullFamilyFromCloud()
      setSyncMessage(result.message)
      if (result.ok) {
        await pullAssignmentsFromCloud()
        toast.push('Cloud backup restored.', 'success')
        await refreshAuth()
      }
    } catch (e) {
      setSyncMessage(e instanceof Error ? e.message : 'Cloud restore failed.')
    } finally { setSyncBusy(null) }
  }

  async function handleDeleteCloudBackup() {
    if (!parent) return
    setSyncBusy('delete'); setSyncMessage('')
    const result = await deleteCloudBackup()
    setSyncMessage(result.message)
    if (result.ok) await refreshAuth()
    setSyncBusy(null)
  }

  async function handleChangePassword() {
    setPasswordMessage('')
    if (newPassword !== confirmNewPassword) {
      setPasswordMessage('The two new passwords do not match.')
      return
    }
    const result = await changePassword(currentPassword, newPassword)
    setPasswordMessage(result.ok ? result.message : result.error)
    if (result.ok) {
      setCurrentPassword('')
      setNewPassword('')
      setConfirmNewPassword('')
      await signOut()
    }
  }

  async function handleDeleteAccount() {
    const result = await deleteAccount(deletePassword)
    if (!result.ok) {
      setSyncMessage(result.error)
      return
    }
    setConfirmDeleteAccount(false)
    setDeletePassword('')
    await signOut()
    navigate('/')
  }

  return (
    <div className="page parent">
      <header className="parent__head">
        <div>
          <p className="eyebrow">Grown-ups only</p>
          <h1>Parent area</h1>
          <p className="muted">
            See how each child is doing, adjust settings, check lessons before they go live, and
            keep a backup.
          </p>
        </div>
        <Button variant="secondary" onClick={lock} icon={<Icon name="lock" size={16} />}>
          Lock parent area
        </Button>
      </header>

      <Tabs
        idPrefix="parent"
        label="Parent area sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'children', label: 'Children', icon: <Icon name="user" size={18} /> },
          {
            id: 'lessons',
            label: 'Lessons',
            icon: <Icon name="book" size={18} />,
            badge: drafts.length > 0 ? <span className="parent__count">{drafts.length}</span> : null,
          },
          { id: 'assignments', label: 'Assignments', icon: <Icon name="target" size={18} /> },
          { id: 'material', label: 'Material', icon: <Icon name="upload" size={18} /> },
          { id: 'settings', label: 'Settings & account', icon: <Icon name="sliders" size={18} /> },
        ]}
      />

      {tab === 'children' ? (
        <section className="parent__panel" aria-label="Children">
          <h2>Children on this device</h2>
          <div className="parent__children">
            <ChildList />
          </div>
          <p className="subtle">
            Want another child? Use “Add a learner” on the “Who is learning today?” screen.
          </p>
        </section>
      ) : null}

      {tab === 'lessons' ? (
        <section className="parent__panel" aria-label="Lessons">
          <div className="parent__panel-head">
            <div>
              <h2>Lessons waiting for review</h2>
              <p className="muted">
                Draft lessons are hidden from learners until you mark them as checked. Write one
                with “New lesson”, import a lesson JSON file inside the editor, or draft one from
                your notes in the Material tab.
              </p>
            </div>
            {editor ? null : (
              <div className="row">
                <Button
                  variant="secondary"
                  onClick={() => setTab('material')}
                  icon={<Icon name="upload" size={16} />}
                >
                  From material
                </Button>
                <Button onClick={startNew} icon={<Icon name="plus" size={16} />}>
                  New lesson
                </Button>
              </div>
            )}
          </div>

          {editor ? (
            <LessonEditor
              key={`${editor.lesson.id}:${editor.isNew ? 'new' : 'edit'}`}
              initial={editor.lesson}
              isNew={editor.isNew}
              banner={editor.banner}
              onSaved={(lesson) => setEditor({ lesson, isNew: false })}
              onCancel={() => setEditor(null)}
            />
          ) : (
            <>
              {drafts.length === 0 ? (
                <Card>
                  <p className="muted">Nothing is waiting for review.</p>
                </Card>
              ) : (
                <ul className="lesson-rows">
                  {drafts.map((entry) => (
                    <li key={entry.id} className="lesson-row">
                      <div className="lesson-row__main">
                        <span className="pill">{entry.classId}</span>
                        <div>
                          <strong>{entry.title}</strong>
                          <p className="subtle">
                            {subjectById(entry.subjectId)?.name ?? entry.subjectId} · {entry.unitTitle} ·{' '}
                            {entry.exerciseCount} questions · {entry.source === 'custom' ? 'added here' : 'built in'}
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <ButtonLink to={`/parent/preview/${entry.id}`} variant="secondary" size="sm" icon={<Icon name="eye" size={16} />}>
                          Preview
                        </ButtonLink>
                        <Button
                          size="sm"
                          onClick={() => void approve(entry.id, entry.source)}
                          icon={<Icon name="check" size={16} />}
                        >
                          Mark checked
                        </Button>
                        {entry.source === 'custom' ? (
                          <Button variant="ghost" size="sm" onClick={() => void startEdit(entry.id)}>
                            Edit
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" onClick={() => void startDuplicate(entry.id)}>
                            Copy to edit
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <h2 className="parent__subheading">Lessons added on this device</h2>
              {customLessons.length === 0 ? (
                <Card>
                  <p className="muted">
                    No lessons have been added here yet. Press “New lesson” to build one, or import a
                    lesson JSON file from the editor.
                  </p>
                </Card>
              ) : (
                <ul className="lesson-rows">
                  {customLessons.map((entry) => (
                    <li key={entry.id} className="lesson-row">
                      <div className="lesson-row__main">
                        <span className={`pill ${entry.status === 'checked' ? 'pill--brand' : ''}`}>
                          {entry.status === 'checked' ? 'Checked' : 'Draft'}
                        </span>
                        <div>
                          <strong>{entry.title}</strong>
                          <p className="subtle">
                            {entry.classId} · {subjectById(entry.subjectId)?.name ?? entry.subjectId} ·{' '}
                            {entry.exerciseCount} questions
                          </p>
                        </div>
                      </div>
                      <div className="row">
                        <ButtonLink to={`/parent/preview/${entry.id}`} variant="secondary" size="sm" icon={<Icon name="eye" size={16} />}>
                          Preview
                        </ButtonLink>
                        <Button variant="ghost" size="sm" onClick={() => void startEdit(entry.id)} icon={<Icon name="edit" size={16} />}>
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setPendingDelete({ id: entry.id, title: entry.title })}
                          icon={<Icon name="trash" size={16} />}
                        >
                          Delete
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      ) : null}

      {tab === 'assignments' ? (
        <section className="parent__panel" aria-label="Assignments">
          <h2>Assignments</h2>
          <p className="muted">
            Choose a lesson for a child with an optional due date and a short note. It appears at
            the top of their home screen. No child can see another child's assignments.
          </p>
          <AssignmentsPanel
            profiles={profiles ?? []}
            entries={entries}
            signedIn={Boolean(parent)}
          />
        </section>
      ) : null}

      {tab === 'material' ? (
        <section className="parent__panel" aria-label="Material">
          <div className="parent__panel-head">
            <div>
              <h2>Material to lessons</h2>
              <p className="muted">
                Turn notes, textbook pages or a PDF into a draft lesson. The system reads the
                material, writes the reading parts and questions, and you check everything before
                learners see it.
              </p>
            </div>
          </div>
          <MaterialStudio
            entries={entries}
            defaultClassId={profile?.classId ?? 'B4'}
            onDraftLesson={(lesson, material) => void handleDraftFromMaterial(lesson, material)}
            onOpenLesson={handleOpenImportedLesson}
          />
        </section>
      ) : null}

      {tab === 'settings' ? (
        <section className="parent__panel" aria-label="Settings and backup">
          <div className="editor-card">
            <h2>Appearance</h2>
            <p className="muted">Choose the look that is easiest on the eyes in your home.</p>
            <div className="choice-row">
              <label className={`choice-card${appSettings.theme === 'dark' ? ' choice-card--selected' : ''}`}>
                <input
                  type="radio"
                  name="theme"
                  checked={appSettings.theme === 'dark'}
                  onChange={() => void saveAppSettings({ theme: 'dark' })}
                />
                <span className="choice-card__title">Dark</span>
                <span className="choice-card__text">Navy with yellow highlights</span>
              </label>
              <label className={`choice-card${appSettings.theme === 'light' ? ' choice-card--selected' : ''}`}>
                <input
                  type="radio"
                  name="theme"
                  checked={appSettings.theme === 'light'}
                  onChange={() => void saveAppSettings({ theme: 'light' })}
                />
                <span className="choice-card__title">Light</span>
                <span className="choice-card__text">White pages for bright rooms</span>
              </label>
            </div>
          </div>

          <div className="editor-card">
            <h2>Backup</h2>
            <p className="muted">
              A backup is one file holding every child’s progress, the lessons added here, uploaded
              material, and the settings on this device. Restoring replaces what is on this device.
              The file includes the parent PIN, so keep it somewhere safe.
            </p>
            <div className="row">
              <Button onClick={() => void handleExportBackup()} icon={<Icon name="download" size={16} />}>
                Export backup
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                aria-label="Choose a backup file to restore"
                onChange={(event) => void handlePickBackup(event)}
              />
              <Button
                variant="secondary"
                onClick={() => fileRef.current?.click()}
                icon={<Icon name="upload" size={16} />}
              >
                Restore from backup
              </Button>
            </div>
            {backupMessage ? (
              <p className="lesson-editor__message" role="status">
                {backupMessage}
              </p>
            ) : null}
          </div>

          <div className="editor-card">
            <h2>Parent account &amp; cloud sync</h2>
            {!cloudConfigured ? (
              <>
                <p className="muted">
                  Cloud accounts are not configured on this deployment. Local backups above still
                  work. To enable accounts and multi-device sync, run <code>db/schema.sql</code> on
                  Neon and set <code>DATABASE_URL</code> in Vercel.
                </p>
              </>
            ) : !parent ? (
              <>
                <p className="muted">
                  Create a parent account with an email and password to back up all children and
                  restore them on another device. Your password is stored only as a salted, slow
                  hash; children never need an email address or password.
                </p>
                <ButtonLink to="/account" icon={<Icon name="user" size={16} />}>
                  Sign in or create parent account
                </ButtonLink>
              </>
            ) : (
              <>
                <p className="muted">
                  Signed in as <strong>{parent.email}</strong>.
                  {snapshot
                    ? ` Last cloud backup: ${new Date(snapshot.updatedAt).toLocaleString()} (${snapshot.profileCount} profile${snapshot.profileCount === 1 ? '' : 's'}).`
                    : ' No cloud backup saved yet.'}
                </p>
                <div className="editor-actions">
                  <Button onClick={() => void handleCloudPush()} disabled={syncBusy !== null} icon={<Icon name="upload" size={16} />}>
                    Save family to cloud
                  </Button>
                  <Button variant="secondary" onClick={() => void handleCloudPull()} disabled={syncBusy !== null} icon={<Icon name="download" size={16} />}>
                    Restore from cloud
                  </Button>
                  <Button variant="ghost" onClick={() => void handleDeleteCloudBackup()} disabled={syncBusy !== null}>
                    Delete cloud backup
                  </Button>
                </div>
                {syncMessage ? (
                  <p className="lesson-editor__message" role="status">
                    {syncMessage}
                  </p>
                ) : null}

                <h3 style={{ marginTop: 24 }}>Change password</h3>
                <div className="stack">
                  <label className="field">
                    <span className="field__label">Current password</span>
                    <input className="input" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                  </label>
                  <label className="field">
                    <span className="field__label">New password (10+ characters)</span>
                    <input className="input" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                  </label>
                  <label className="field">
                    <span className="field__label">Repeat new password</span>
                    <input className="input" type="password" autoComplete="new-password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} />
                  </label>
                  <Button onClick={() => void handleChangePassword()} variant="secondary">
                    Update password
                  </Button>
                  {passwordMessage ? <p className="lesson-editor__message" role="status">{passwordMessage}</p> : null}
                </div>

                <h3 style={{ marginTop: 24 }}>Delete parent account</h3>
                <p className="subtle">
                  Removes your account, sessions, recovery codes, cloud backup and assignments. Local
                  data on this device is kept until you clear the browser storage yourself.
                </p>
                <Button variant="danger" onClick={() => setConfirmDeleteAccount(true)}>
                  Delete account…
                </Button>
              </>
            )}
          </div>

          <div className="editor-card">
            <h2>How this app handles data</h2>
            <ul className="parent__facts">
              <li>By default everything is stored in this browser on this device (offline-first).</li>
              <li>
                Optional cloud sync uses your Neon database only when configured (DATABASE_URL).
                Parent passwords are stored as salted PBKDF2-HMAC-SHA256 hashes (600,000 iterations),
                never as plain text.
              </li>
              <li>
                Uploaded material (PDFs, notes and pasted text) is read and saved on this device
                only. Remove it any time in the Material tab.
              </li>
              <li>There are no adverts and no trackers, and no personal details are asked for.</li>
              <li>
                The parent PIN is a casual lock only. Anyone who can use this browser’s developer
                tools can get around it.
              </li>
              <li>
                You can also move data manually: export a backup here and restore it on another device.
              </li>
            </ul>
            <Link to="/home">Back to the learner home</Link>
          </div>
        </section>
      ) : null}

      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Delete this lesson?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingDelete(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={() => void confirmDelete()}>
              Delete lesson
            </Button>
          </>
        }
      >
        <p>
          “{pendingDelete?.title}” will be removed from this device. Progress children already made
          on it is kept but will no longer appear.
        </p>
      </Modal>

      <Modal
        open={pendingImport !== null}
        onClose={() => setPendingImport(null)}
        title={pendingImport?.ok ? 'Restore this backup?' : 'That backup cannot be used'}
        size="sm"
        footer={
          pendingImport?.ok ? (
            <>
              <Button variant="ghost" onClick={() => setPendingImport(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void confirmImport()}>
                Replace everything
              </Button>
            </>
          ) : (
            <Button onClick={() => setPendingImport(null)}>Close</Button>
          )
        }
      >
        {pendingImport?.ok ? (
          <p>
            This will replace every child’s progress, the lessons added on this device, and the
            settings with what is in the file. It cannot be undone.
          </p>
        ) : (
          <ul className="parent__errors">
            {pendingImport?.ok === false
              ? pendingImport.errors.slice(0, 8).map((error, index) => <li key={index}>{error}</li>)
              : null}
          </ul>
        )}
      </Modal>

      <Modal
        open={confirmDeleteAccount}
        onClose={() => setConfirmDeleteAccount(false)}
        title="Delete your parent account?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDeleteAccount(false)}>
              Keep account
            </Button>
            <Button variant="danger" onClick={() => void handleDeleteAccount()}>
              Delete account permanently
            </Button>
          </>
        }
      >
        <p>This cannot be undone. Enter your password to confirm.</p>
        <label className="field">
          <span className="field__label">Password</span>
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
          />
        </label>
      </Modal>
    </div>
  )
}

/** Each child reads its own live stats, so a change in settings updates straight away. */
function ChildList() {
  const { profiles } = useProfile()
  const { entries } = useCatalog()

  if (!profiles || profiles.length === 0) {
    return (
      <Card>
        <p className="muted">
          There are no learner profiles yet. Go back to the home screen to add one.
        </p>
      </Card>
    )
  }

  return (
    <>
      {profiles.map((child) => (
        <ChildCard key={child.id} profile={child} entries={entries} />
      ))}
    </>
  )
}
