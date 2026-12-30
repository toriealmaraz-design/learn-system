import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { Icon } from '../../components/icon'
import { Button } from '../../components/button'
import { useActiveProfile } from '../../lib/profile-context'
import { useToast } from '../../components/toast'
import { readMaterialFile } from '../../lib/material/read-material'
import { listCourses, saveCourse, deleteCourse, type CourseRecord } from '../../lib/storage/courses'
import { SAMPLE_COURSE_ID } from '../course-player/sample-course'
import { YOUTUBE_COURSES } from '../course-player/youtube-courses'
import { pluralise } from '../../lib/text'
import { countWords } from '../../lib/learning/material-lesson'

export function CoursesPage() {
  const { profileId } = useActiveProfile()
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const [courses, setCourses] = useState<CourseRecord[]>([])
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [fileName, setFileName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    void listCourses(profileId).then((rows) => { if (active) setCourses(rows) })
    return () => { active = false }
  }, [profileId])

  async function refresh() {
    setCourses(await listCourses(profileId))
  }

  async function handleFile(file: File) {
    setError(''); setMessage('')
    const ext = (file.name.split('.').pop() ?? '').toLowerCase()
    if (ext === 'pdf') { setError('PDF is not enabled in this phase. Paste the text instead.'); return }
    const result = await readMaterialFile(file)
    if (!result.ok) { setError(result.error); return }
    if (result.kind !== 'text') { setError('That file is not text.'); return }
    setText(result.text)
    setFileName(result.fileName)
    setTitle(result.titleSuggestion || file.name)
    setMessage(`Read ${pluralise(countWords(result.text), 'word')} from ${file.name}.`)
  }

  async function handleSave() {
    if (!text.trim()) { setError('Paste or upload some text first.'); return }
    setBusy(true); setError('')
    try {
      await saveCourse(profileId, title, text)
      setTitle(''); setText(''); setFileName('')
      setMessage('Course saved.')
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.')
    } finally { setBusy(false) }
  }

  async function handleDelete(id: string) {
    await deleteCourse(id)
    toast.push('Course removed.', 'success')
    await refresh()
  }

  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="My courses" title="My courses" subtitle="Upload or paste your notes. The AI tutor can answer from them." actions={<Link className="btn btn--ghost btn--sm" to="/home">Home</Link>} />
      <Card className="stack">
        <h2 className="card__title">Add a course</h2>
        <div className="row" style={{ gap: 8 }}>
          <input ref={fileRef} type="file" className="sr-only" accept=".txt,.md,.markdown,.html,.htm,text/plain,text/markdown,text/html" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void handleFile(f) }} />
          <Button variant="secondary" onClick={() => fileRef.current?.click()} icon={<Icon name="upload" size={16} />}>Upload text/Markdown/HTML</Button>
        </div>
        <label className="field">
          <span>Title</span>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Course title" />
        </label>
        <label className="field">
          <span>Text</span>
          <textarea className="textarea" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your notes here." />
        </label>
        {fileName ? <p className="muted" style={{ margin: 0, fontSize: 12 }}>From: {fileName}</p> : null}
        {error ? <p role="alert" style={{ color: 'var(--error, #ef4444)' }}>{error}</p> : null}
        {message ? <p role="status" className="muted">{message}</p> : null}
        <Button onClick={() => void handleSave()} disabled={busy || !text.trim()}>{busy ? 'Saving…' : 'Save course'}</Button>
      </Card>

      <Card className="stack">
        <h2 className="card__title">Free YouTube courses (class 1 to SHS 3)</h2>
        <p className="muted">Short courses built from free YouTube videos and online resources.</p>
        <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 8 }}>
          {YOUTUBE_COURSES.map((c) => (
            <li key={c.id} className="row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 10, background: 'var(--surface-2, #f1f5f9)' }}>
              <div>
                <strong>{c.title}</strong>
                <p className="muted" style={{ margin: 0, fontSize: 12 }}>{c.description}</p>
              </div>
              <Link className="btn btn--primary btn--sm" to={`/course/${c.id}`}>Start course</Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="stack">
        <h2 className="card__title">Learning courses</h2>
        <p className="muted">Try the sample course to see the new course player.</p>
        <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 8 }}>
          <li className="row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 10, background: 'var(--surface-2, #f1f5f9)' }}>
            <div>
              <strong>Digital Marketing Basics</strong>
              <p className="muted" style={{ margin: 0, fontSize: 12 }}>Sample course · 3 modules</p>
            </div>
            <Link className="btn btn--primary btn--sm" to={`/course/${SAMPLE_COURSE_ID}`}>Start course</Link>
          </li>
        </ul>
      </Card>

      <Card className="stack">
        <h2 className="card__title">Saved courses</h2>
        {courses.length === 0 ? <p className="muted">No courses yet.</p> : (
          <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 8 }}>
            {courses.map((c) => (
              <li key={c.id} className="row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 10, background: 'var(--surface-2, #f1f5f9)' }}>
                <div>
                  <strong>{c.title}</strong>
                  <p className="muted" style={{ margin: 0, fontSize: 12 }}>{pluralise(c.wordCount, 'word')}</p>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <Link className="btn btn--secondary btn--sm" to={`/ai?course=${c.id}`}>Study with AI</Link>
                  <Button variant="ghost" size="sm" onClick={() => void handleDelete(c.id)}>Remove</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </main>
  )
}