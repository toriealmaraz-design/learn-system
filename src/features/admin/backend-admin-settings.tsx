import { useRef, useState, type ChangeEvent } from 'react'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { Modal } from '../../components/modal'
import { useToast } from '../../components/toast'
import { useProfile } from '../../lib/profile-context'
import { CLASS_IDS, CLASS_LABELS } from '../../content/classes'
import { clampDailyGoal } from '../../lib/learning/mastery'
import { useAuth } from '../../lib/auth/context'
import { changePassword, deleteAccount } from '../../lib/auth/client'
import {
  backupFileName,
  downloadBackup,
  exportBackup,
  importBackup,
  parseBackupText,
} from '../../lib/storage/backup'
import { saveAppSettings } from '../../lib/storage/settings'
import { deleteCloudBackup, pullFamilyFromCloud, pushFamilyToCloud } from '../../lib/sync/cloud'
import { pullAssignmentsFromCloud, pushAssignmentsToCloud } from '../../lib/sync/assignments'

export function AdminSettings() {
  const { appSettings } = useProfile()
  const { parent, snapshot, cloudConfigured, refresh: refreshAuth, signOut } = useAuth()
  const toast = useToast()
  const [syncBusy, setSyncBusy] = useState<'push' | 'pull' | 'delete' | null>(null)
  const [syncMessage, setSyncMessage] = useState('')
  const [backupMessage, setBackupMessage] = useState('')
  const [pendingImport, setPendingImport] = useState<Awaited<ReturnType<typeof parseBackupText>> | null>(null)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [deletePassword, setDeletePassword] = useState('')
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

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
    setSyncBusy('push')
    setSyncMessage('')
    try {
      const result = await pushFamilyToCloud()
      setSyncMessage(result.message)
      if (result.ok) {
        toast.push('Backup saved to cloud.', 'success')
        await pushAssignmentsToCloud()
        await refreshAuth()
      }
    } catch (e) {
      setSyncMessage(e instanceof Error ? e.message : 'Cloud sync failed.')
    } finally {
      setSyncBusy(null)
    }
  }

  async function handleCloudPull() {
    if (!parent) return
    setSyncBusy('pull')
    setSyncMessage('')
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
    } finally {
      setSyncBusy(null)
    }
  }

  async function handleDeleteCloudBackup() {
    if (!parent) return
    setSyncBusy('delete')
    setSyncMessage('')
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
  }

  return (
    <div className="stack">
      <Card className="stack">
        <h2 className="card__title">Appearance</h2>
        <p className="muted">Choose the look that is easiest on the eyes.</p>
        <div className="choice-row">
          <label className={`choice-card${appSettings.theme === 'dark' ? ' choice-card--selected' : ''}`}>
            <input
              type="radio"
              name="theme"
              checked={appSettings.theme === 'dark'}
              onChange={() => void saveAppSettings({ theme: 'dark' })}
            />
            <span className="choice-card__title">Dark</span>
            <span className="choice-card__text">Navy with amber highlights</span>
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
      </Card>

      <Card className="stack">
        <h2 className="card__title">School</h2>
        <p className="muted">Set the name, term, and year shown on reports and certificates.</p>
        <label className="field">
          <span className="field__label">School name</span>
          <input className="input" value={appSettings.schoolName} onChange={(e) => void saveAppSettings({ schoolName: e.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Term</span>
          <input className="input" value={appSettings.term} onChange={(e) => void saveAppSettings({ term: e.target.value })} placeholder="e.g. Term 1" />
        </label>
        <label className="field">
          <span className="field__label">School year</span>
          <input className="input" value={appSettings.schoolYear} onChange={(e) => void saveAppSettings({ schoolYear: e.target.value })} placeholder="e.g. 2026/2027" />
        </label>
      </Card>

      <Card className="stack">
        <h2 className="card__title">Learner defaults</h2>
        <p className="muted">Defaults used when a new learner is approved.</p>
        <label className="field">
          <span className="field__label">Daily goal (lessons)</span>
          <select className="select" value={appSettings.defaultDailyGoal} onChange={(e) => void saveAppSettings({ defaultDailyGoal: clampDailyGoal(Number(e.target.value)) })}>
            {[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Default class</span>
          <select className="select" value={appSettings.defaultClass} onChange={(e) => void saveAppSettings({ defaultClass: e.target.value })}>
            {CLASS_IDS.map((id) => <option key={id} value={id}>{CLASS_LABELS[id]}</option>)}
          </select>
        </label>
      </Card>

      <Card className="stack">
        <h2 className="card__title">Admin account</h2>
        {!parent ? (
          <p className="muted">Sign in or create an admin account to manage cloud sync.</p>
        ) : (
          <p className="muted">Signed in as <strong>{parent.email}</strong>.</p>
        )}
        <div className="row">
          <ButtonLink to="/account" variant="secondary">Open account page</ButtonLink>
          {parent ? <Button variant="ghost" onClick={() => void signOut()}>Sign out</Button> : null}
        </div>
      </Card>

      <Card className="stack">
        <h2 className="card__title">Backup</h2>
        <p className="muted">
          A backup is one file holding every learner profile, the lessons added here, uploaded
          material, and the settings on this device. Restoring replaces what is on this device.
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
      </Card>

      <Card className="stack">
        <h2 className="card__title">Admin account and cloud sync</h2>
        {!cloudConfigured ? (
          <p className="muted">
            Cloud accounts are not configured on this deployment. Local backups above still work.
            To enable accounts and multi-device sync, run the database schema on Neon and set
            DATABASE_URL in Vercel.
          </p>
        ) : !parent ? (
          <>
            <p className="muted">
              Create an admin account with an email and password to back up all learners and
              restore them on another device. Your password is stored only as a salted, slow hash;
              learners never need an email address or password.
            </p>
            <ButtonLink to="/account" icon={<Icon name="user" size={16} />}>
              Sign in or create admin account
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
                Save to cloud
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

            <h3 style={{ marginTop: 24 }}>Delete admin account</h3>
            <p className="subtle">
              Removes your account, sessions, recovery codes, cloud backup and assignments. Local
              data on this device is kept until you clear the browser storage yourself.
            </p>
            <Button variant="danger" onClick={() => setConfirmDeleteAccount(true)}>
              Delete account…
            </Button>
          </>
        )}
      </Card>

      <Card className="stack">
        <h2 className="card__title">How this app handles data</h2>
        <ul className="parent__facts">
          <li>By default everything is stored in this browser on this device (offline-first).</li>
          <li>
            Optional cloud sync uses your Neon database only when configured (DATABASE_URL).
            Account passwords are stored as salted PBKDF2-HMAC-SHA256 hashes (600,000 iterations),
            never as plain text.
          </li>
          <li>
            Uploaded material (PDFs, notes and pasted text) is read and saved on this device
            only. Remove it any time in the Content tab.
          </li>
          <li>There are no adverts and no trackers, and no personal details are asked for.</li>
          <li>
            You can also move data manually: export a backup here and restore it on another device.
          </li>
        </ul>
      </Card>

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
            This will replace every learner profile, the lessons added on this device, and the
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
        title="Delete your admin account?"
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
