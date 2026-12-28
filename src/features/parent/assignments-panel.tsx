import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Button } from '../../components/button'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { useToast } from '../../components/toast'
import { CLASS_LABELS } from '../../content/classes'
import { db, type Profile } from '../../lib/db'
import { deleteAssignment, deleteAssignmentFromCloud, pullAssignmentsFromCloud, pushAssignmentsToCloud, saveAssignment } from '../../lib/sync/assignments'
import type { CatalogEntry } from '../../lib/learning/path'

function todayPlus(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export function AssignmentsPanel({
  profiles,
  entries,
  signedIn,
}: {
  profiles: Profile[]
  entries: CatalogEntry[]
  signedIn: boolean
}) {
  const toast = useToast()
  const rows = useLiveQuery(() => db.assignments.toArray(), []) ?? []
  const [childProfileId, setChildProfileId] = useState(profiles[0]?.id ?? '')
  const [lessonId, setLessonId] = useState('')
  const [dueDate, setDueDate] = useState(todayPlus(7))
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const availableLessons = useMemo(() => {
    const child = profiles.find((p) => p.id === childProfileId)
    return entries.filter((entry) => entry.status !== 'draft' && (!child || entry.classId === child.classId))
  }, [entries, profiles, childProfileId])

  const selectedLesson = availableLessons.find((entry) => entry.id === lessonId)

  async function handleSave() {
    const target = childProfileId || profiles[0]?.id
    const lesson = lessonId || availableLessons[0]?.id
    if (!target || !lesson) {
      toast.push('Add a child profile and choose a lesson first.', 'error')
      return
    }
    setBusy(true)
    try {
      await saveAssignment({ childProfileId: target, lessonId: lesson, dueDate: dueDate || null, note })
      setNote('')
      toast.push('Assignment saved.', 'success')
      if (signedIn) void pushAssignmentsToCloud()
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove(id: string) {
    await deleteAssignment(id)
    if (signedIn) void deleteAssignmentFromCloud(id)
    toast.push('Assignment removed.')
  }

  return (
    <div className="stack">
      {profiles.length === 0 ? (
        <Card>
          <p className="muted">Add a learner on the home screen before assigning lessons.</p>
        </Card>
      ) : (
        <div className="editor-card">
          <h3>Assign a lesson</h3>
          <div className="stack">
            <label className="field">
              <span className="field__label">Child</span>
              <select className="input" value={childProfileId || profiles[0]?.id || ''} onChange={(e) => { setChildProfileId(e.target.value); setLessonId('') }}>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nickname} ({p.classId} · {CLASS_LABELS[p.classId]})
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Lesson</span>
              <select className="input" value={lessonId || availableLessons[0]?.id || ''} onChange={(e) => setLessonId(e.target.value)}>
                {availableLessons.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.title} ({entry.subjectId})
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Due date (optional)</span>
              <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Short note (optional)</span>
              <input
                className="input"
                maxLength={240}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Let's do this together after lunch"
              />
            </label>
            {selectedLesson ? (
              <p className="subtle">{selectedLesson.objective}</p>
            ) : null}
            <Button onClick={() => void handleSave()} disabled={busy} icon={<Icon name="plus" size={16} />}>
              Save assignment
            </Button>
          </div>
        </div>
      )}

      {signedIn ? (
        <div className="row">
          <Button variant="secondary" size="sm" onClick={() => void pushAssignmentsToCloud().then(() => toast.push('Assignments sent to cloud.'))}>
            Share assignments to cloud
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void pullAssignmentsFromCloud().then(() => toast.push('Assignments loaded from cloud.'))}>
            Load from cloud
          </Button>
        </div>
      ) : null}

      <div className="editor-card">
        <h3>Current assignments ({rows.length})</h3>
        {rows.length === 0 ? (
          <p className="muted">Nothing assigned yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Child</th>
                  <th>Lesson</th>
                  <th>Due</th>
                  <th>Note</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const child = profiles.find((p) => p.id === row.childProfileId)
                  const lesson = entries.find((e) => e.id === row.lessonId)
                  return (
                    <tr key={row.id}>
                      <td>{child?.nickname ?? 'Removed profile'}</td>
                      <td>{lesson?.title ?? row.lessonId}</td>
                      <td>{row.dueDate ?? '—'}</td>
                      <td>{row.note || '—'}</td>
                      <td>
                        <Button variant="ghost" size="sm" onClick={() => void handleRemove(row.id)}>
                          Remove
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
