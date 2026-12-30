import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Brain, X, Send, Loader2 } from 'lucide-react'
import { useActiveProfile } from '../../lib/profile-context'
import { getStructuredCourse, type StructuredCourse } from '../course-player/storage'
import { getAiConfig } from '../../lib/storage/ai-config'
import './ai-widget.css'

interface Message {
  role: 'user' | 'assistant'
  text: string
}

function parseCourseId(pathname: string): string | null {
  const m = pathname.match(/^\/course\/([^/]+)/)
  return m ? m[1] : null
}

function parseLessonId(pathname: string): string | null {
  const m = pathname.match(/^\/lesson\/([^/]+)/)
  return m ? m[1] : null
}

export function AiWidget() {
  const { profile } = useActiveProfile()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hi! Ask me about your lessons and I will help.' },
  ])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  if (!profile) return null

  async function buildContext(): Promise<{
    context?: string
    courseId?: string
    lessonId?: string
    courseTitle?: string
    lessonTitle?: string
    progress?: string
  }> {
    const courseId = parseCourseId(location.pathname)
    if (courseId) {
      const course: StructuredCourse | undefined = getStructuredCourse(courseId)
      if (course) {
        let currentLessonId: string | null = null
        try {
          currentLessonId = localStorage.getItem(`nexuslearn_course_current_${courseId}`)
        } catch {
          currentLessonId = null
        }
        const lesson = currentLessonId
          ? course.modules.flatMap((m) => m.lessons).find((l) => l.id === currentLessonId)
          : null
        const parts: string[] = []
        parts.push(`Course: ${course.title}`)
        parts.push(`Description: ${course.description}`)
        if (lesson) {
          parts.push(`Current lesson: ${lesson.title} (${lesson.type})`)
          if (lesson.content) parts.push(`Lesson content: ${lesson.content}`)
        }
        let progress: string | undefined
        try {
          const raw = localStorage.getItem(`nexuslearn_course_progress_${courseId}`)
          if (raw) {
            const p = JSON.parse(raw)
            progress = `${(p.completedLessonIds || []).length}/${course.modules.flatMap((m) => m.lessons).length} lessons completed`
          }
        } catch {
          progress = undefined
        }
        return {
          context: parts.join('\n'),
          courseId,
          lessonId: currentLessonId ?? undefined,
          courseTitle: course.title,
          lessonTitle: lesson?.title,
          progress,
        }
      }
    }
    const lessonId = parseLessonId(location.pathname)
    if (lessonId) {
      return { context: `The learner is viewing lesson ${lessonId}.`, lessonId }
    }
    return {}
  }

  async function ask(e?: React.FormEvent) {
    e?.preventDefault()
    const q = question.trim()
    if (!q || busy) return
    setMessages((m) => [...m, { role: 'user', text: q }])
    setQuestion('')
    setBusy(true)
    try {
      const ctx = await buildContext()
      const aiConfig = await getAiConfig().catch(() => null)
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question: q,
          mode: 'default',
          context: ctx.context,
          courseId: ctx.courseId,
          lessonId: ctx.lessonId,
          courseTitle: ctx.courseTitle,
          lessonTitle: ctx.lessonTitle,
          progress: ctx.progress,
          apiKey: aiConfig?.apiKey,
          model: aiConfig?.model,
          baseUrl: aiConfig?.baseUrl,
          systemPrompt: aiConfig?.systemPrompt,
          enabled: aiConfig?.enabled,
        }),
        credentials: 'same-origin',
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        answer?: string
        error?: string
      }
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: data.ok ? (data.answer ?? '') : (data.error ?? 'Could not answer.') },
      ])
    } catch {
      setMessages((m) => [...m, { role: 'assistant', text: 'Could not reach the tutor.' }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {open && (
        <div ref={panelRef} className="aiw-panel" role="dialog" aria-label="Nexus AI">
          <div className="aiw-head">
            <div className="aiw-head__title">
              <Brain size={16} />
              <span>Nexus AI</span>
            </div>
            <button type="button" className="aiw-close" onClick={() => setOpen(false)} aria-label="Close">
              <X size={16} />
            </button>
          </div>
          <div className="aiw-messages">
            {messages.map((m, i) => (
              <div key={i} className={`aiw-msg aiw-msg--${m.role}`}>
                <p className="aiw-msg__role">{m.role === 'user' ? 'You' : 'Nexus AI'}</p>
                <p className="aiw-msg__text">{m.text}</p>
              </div>
            ))}
            {busy && (
              <div className="aiw-msg aiw-msg--assistant">
                <p className="aiw-msg__role">Nexus AI</p>
                <p className="aiw-msg__text">
                  <Loader2 size={14} className="aiw-spin" /> Thinking...
                </p>
              </div>
            )}
          </div>
          <form className="aiw-form" onSubmit={(e) => void ask(e)}>
            <input
              ref={inputRef}
              className="aiw-input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question..."
              disabled={busy}
            />
            <button type="submit" className="aiw-send" disabled={busy || !question.trim()} aria-label="Send">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        className="aiw-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Nexus AI"
      >
        <Brain size={22} />
      </button>
    </>
  )
}