import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { listCourses, type CourseRecord } from '../../lib/storage/courses'
import { useActiveProfile } from '../../lib/profile-context'
import { getAiConfig } from '../../lib/storage/ai-config'

type Message = { role: 'user' | 'assistant'; text: string }

type Mode = 'default' | 'deep' | 'task' | 'homework'

export function AiTutor() {
  const { profileId } = useActiveProfile()
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState<Mode>('default')
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hi! Ask me a question about your lessons and I will help.' },
  ])
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [courses, setCourses] = useState<CourseRecord[]>([])
  const [courseId, setCourseId] = useState<string>(searchParams.get('course') ?? '')

  useEffect(() => {
    void listCourses(profileId).then(setCourses)
  }, [profileId])

  async function ask(e: FormEvent) {
    e.preventDefault()
    const q = question.trim()
    if (!q) return
    setMessages((m) => [...m, { role: 'user', text: q }])
    setQuestion('')
    setBusy(true)
    try {
      const selected = courses.find((c) => c.id === courseId)
      const context = selected ? selected.text.slice(0, 6000) : undefined
      const aiConfig = await getAiConfig().catch(() => null)
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question: q,
          mode,
          context,
          apiKey: aiConfig?.apiKey,
          model: aiConfig?.model,
          baseUrl: aiConfig?.baseUrl,
          systemPrompt: aiConfig?.systemPrompt,
          enabled: aiConfig?.enabled,
        }),
        credentials: 'same-origin',
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; answer?: string; error?: string }
      setMessages((m) => [...m, { role: 'assistant', text: data.ok ? (data.answer ?? '') : (data.error ?? 'Could not answer.') }])
    } catch {
      setMessages((m) => [...m, { role: 'assistant', text: 'Could not reach the tutor.' }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="AI tutor" title="Ask a question" subtitle="Pick a mode, then ask." actions={<Link className="btn btn--ghost btn--sm" to="/home">Home</Link>} />
      <Card className="stack">
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {(['default', 'deep', 'task', 'homework'] as Mode[]).map((m) => (
            <button key={m} type="button" className={`btn btn--sm ${mode === m ? 'btn--primary' : 'btn--secondary'}`} onClick={() => setMode(m)}>
              {m === 'default' ? 'Normal' : m === 'deep' ? 'Deep thinking' : m === 'task' ? 'Task mode' : 'Homework helper'}
            </button>
          ))}
        </div>
        {courses.length > 0 ? (
          <label className="field">
            <span>Ground in course</span>
            <select className="select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">None</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
        ) : null}
        <div className="stack" style={{ gap: 8, maxHeight: 400, overflowY: 'auto' }}>
          {messages.map((m, i) => (
            <div key={i} className={`p-3 rounded-xl text-sm ${m.role === 'user' ? 'bg-slate-100 ml-8' : 'bg-teal-50 mr-8'}`}>
              <p className="muted" style={{ margin: 0, fontSize: 11, fontWeight: 700 }}>{m.role === 'user' ? 'You' : 'Tutor'}</p>
              <p style={{ margin: 0 }}>{m.text}</p>
            </div>
          ))}
        </div>
        <form className="row" style={{ gap: 8 }} onSubmit={(e) => void ask(e)}>
          <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about fractions, reading, science..." disabled={busy} />
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => {
            const SR = (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition
            if (!SR) { alert('Voice input is not supported in this browser.'); return }
            if (listening) return
            const rec = new SR()
            rec.lang = 'en-US'
            rec.interimResults = false
            rec.onresult = (ev: any) => { const t = ev.results?.[0]?.[0]?.transcript; if (t) setQuestion((q) => (q ? q + ' ' + t : t)) }
            rec.onend = () => setListening(false)
            rec.onerror = () => setListening(false)
            setListening(true)
            rec.start()
          }} disabled={busy || listening}>{listening ? 'Listening…' : 'Mic'}</button>
          <button className="btn btn--primary btn--sm" type="submit" disabled={busy || !question.trim()}>{busy ? '...' : 'Ask'}</button>
        </form>
      </Card>
    </main>
  )
}