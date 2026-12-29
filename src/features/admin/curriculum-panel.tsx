import { useEffect, useState, type FormEvent } from 'react'
import { Card } from '../../components/card'
import { useToast } from '../../components/toast'
import { CLASS_IDS, CLASS_LABELS, type ClassId } from '../../content/classes'
import {
  curriculumAction,
  listCurriculumDrafts,
  type CurriculumDraftRow,
} from '../../lib/admin/ops'

const SUBJECTS = ['Maths', 'English', 'Science', 'Computing', 'Social Studies', 'RME', 'French', 'Ghanaian Language']

export function CurriculumPanel() {
  const toast = useToast()
  const [drafts, setDrafts] = useState<CurriculumDraftRow[]>([])
  const [busy, setBusy] = useState(false)
  const [classId, setClassId] = useState<ClassId>('B4')
  const [subject, setSubject] = useState('Maths')
  const [title, setTitle] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [sourceText, setSourceText] = useState('')
  const [lastOutline, setLastOutline] = useState<unknown>(null)

  async function refresh() {
    const res = await listCurriculumDrafts()
    if (res.ok) setDrafts(res.data.drafts || [])
  }

  useEffect(() => {
    let cancelled = false
    void listCurriculumDrafts().then((res) => {
      if (!cancelled && res.ok) setDrafts(res.data.drafts || [])
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function onDraft(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      toast.push('Enter a lesson title.', 'error')
      return
    }
    setBusy(true)
    const res = await curriculumAction({
      action: 'draft',
      classId,
      subject,
      title: title.trim(),
      sourceUrl: sourceUrl.trim() || undefined,
      sourceText: sourceText.trim() || undefined,
    })
    setBusy(false)
    if (!res.ok) {
      toast.push(res.error, 'error')
      return
    }
    setLastOutline(res.data.outline ?? null)
    toast.push('Rough draft created. Review before learners see anything.', 'success')
    setTitle('')
    await refresh()
  }

  async function onFetchPreview() {
    if (!sourceUrl.trim()) {
      toast.push('Paste a public page URL first.', 'error')
      return
    }
    setBusy(true)
    const res = await curriculumAction({ action: 'fetch', sourceUrl: sourceUrl.trim(), title: title || undefined })
    setBusy(false)
    if (!res.ok) {
      toast.push(res.error, 'error')
      return
    }
    const preview = typeof res.data.textPreview === 'string' ? res.data.textPreview : ''
    setSourceText(preview)
    toast.push(`Fetched ${res.data.textLength ?? 0} characters from ${res.data.host ?? 'source'}.`, 'success')
  }

  async function markReady(id: string) {
    setBusy(true)
    const res = await curriculumAction({ action: 'publish_outline', id })
    setBusy(false)
    if (!res.ok) {
      toast.push(res.error, 'error')
      return
    }
    toast.push(typeof res.data.message === 'string' ? res.data.message : 'Marked ready.', 'success')
    await refresh()
  }

  async function removeDraft(id: string) {
    setBusy(true)
    const res = await curriculumAction({ action: 'delete', id })
    setBusy(false)
    if (!res.ok) {
      toast.push(res.error, 'error')
      return
    }
    toast.push('Draft removed.', 'info')
    await refresh()
  }

  return (
    <div className="stack admin-curriculum">
      <Card className="stack">
        <h2>Automated curriculum draft</h2>
        <p className="muted">
          Fetch public educational text or paste notes. The system builds a <strong>rough</strong> lesson
          outline (reading parts + draft questions) under each course/class. Nothing is shown to learners until
          an admin reviews and marks a lesson checked.
        </p>
        <form className="stack" onSubmit={onDraft}>
          <label className="field">
            <span>Class</span>
            <select value={classId} onChange={(e) => setClassId(e.target.value as ClassId)}>
              {CLASS_IDS.map((id) => (
                <option key={id} value={id}>{CLASS_LABELS[id]}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Subject / course</span>
            <select value={subject} onChange={(e) => setSubject(e.target.value)}>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Lesson title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Fractions of a whole" maxLength={200} />
          </label>
          <label className="field">
            <span>Source URL (optional public page)</span>
            <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://…" />
          </label>
          <div className="row" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--secondary" disabled={busy} onClick={() => void onFetchPreview()}>
              Fetch &amp; extract text
            </button>
          </div>
          <label className="field">
            <span>Source text / notes</span>
            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              rows={8}
              placeholder="Paste curriculum notes or use Fetch first"
            />
          </label>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Working…' : 'Generate rough draft'}
          </button>
        </form>
      </Card>

      {lastOutline != null && (
        <Card className="stack">
          <h3>Last outline (preview)</h3>
          <pre className="admin-curriculum__pre">{JSON.stringify(lastOutline, null, 2)}</pre>
        </Card>
      )}

      <Card className="stack">
        <h2>Drafts under courses</h2>
        {drafts.length === 0 ? (
          <p className="muted">No drafts yet. Generate one above.</p>
        ) : (
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {drafts.map((d) => (
              <li key={d.id} className="admin-curriculum__row">
                <div>
                  <strong>{d.title}</strong>
                  <p className="muted">
                    {CLASS_LABELS[d.class_id as ClassId] ?? d.class_id} · {d.subject} · {d.status}
                  </p>
                </div>
                <div className="row" style={{ gap: '0.5rem' }}>
                  <button type="button" className="btn btn--secondary btn--sm" disabled={busy} onClick={() => void markReady(d.id)}>
                    Ready for review
                  </button>
                  <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => void removeDraft(d.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
