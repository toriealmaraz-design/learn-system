import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { subjectById } from '../../content/catalog-meta'
import { CLASS_LABELS } from '../../content/classes'
import type { Lesson } from '../../content/schema'
import { answerKey } from '../../lib/learning/marking'
import { useCatalog } from '../../lib/storage/hooks'
import { useAuth } from '../../lib/auth/context'
import './parent.css'

/** A read-only look at any lesson (including drafts) for an admin, with the answers shown. */
export function ParentLessonPreview() {
  const { lessonId = '' } = useParams()
  const { loadLessonById } = useCatalog()
  const { parent, ready } = useAuth()
  const [loaded, setLoaded] = useState<{ id: string; lesson: Lesson | null } | null>(null)

  useEffect(() => {
    if (loaded?.id === lessonId) return
    let cancelled = false
    void loadLessonById(lessonId).then((lesson) => {
      if (!cancelled) setLoaded({ id: lessonId, lesson })
    })
    return () => {
      cancelled = true
    }
  }, [lessonId, loadLessonById, loaded?.id])

  if (!ready) {
    return (
      <div className="page parent-preview">
        <p className="muted" role="status">Checking your account…</p>
      </div>
    )
  }

  if (!parent || parent.role === 'guardian') {
    return (
      <div className="page parent-preview">
        <Card className="stack">
          <p className="eyebrow">Admin</p>
          <h1>Lesson preview</h1>
          <p className="muted">Sign in as an admin to preview lessons.</p>
          <Link className="btn btn--primary" to="/signin">Admin sign in</Link>
        </Card>
      </div>
    )
  }

  const lesson = loaded?.id === lessonId ? loaded.lesson : undefined

  if (lesson === undefined) {
    return (
      <div className="page parent-preview">
        <p className="muted" role="status">
          Loading lesson…
        </p>
      </div>
    )
  }

  if (lesson === null) {
    return (
      <div className="page parent-preview">
        <Card>
          <h1>Lesson not found</h1>
          <p className="muted">This lesson is not on this device.</p>
          <Link to="/admin?tab=content">Back to content tools</Link>
        </Card>
      </div>
    )
  }

  const subject = subjectById(lesson.subjectId)

  return (
    <div className="page parent-preview">
      <nav aria-label="Breadcrumb">
        <Link to="/admin?tab=content" className="back-link">
          <Icon name="arrowLeft" size={18} />
          Content tools
        </Link>
      </nav>

      <p className="preview-banner" role="status">
        Preview only. {lesson.status === 'draft'
          ? 'This lesson is a draft: learners cannot see it yet.'
          : 'This lesson is checked and visible to learners.'}
      </p>

      <header className="parent-preview__head">
        <p className="eyebrow">
          {lesson.classId} · {CLASS_LABELS[lesson.classId]} · {subject?.name ?? lesson.subjectId} ·{' '}
          {lesson.unit.title}
        </p>
        <h1>{lesson.title}</h1>
        <p className="muted">{lesson.objective}</p>
        <p className="subtle">
          About {lesson.estimatedMinutes} minutes · {lesson.sections.length} reading parts ·{' '}
          {lesson.exercises.length} questions
          {lesson.curriculumRef ? ` · Curriculum code: ${lesson.curriculumRef}` : ''}
        </p>
      </header>

      {lesson.sections.map((section, index) => {
        const exercises = lesson.exercises.filter((exercise) => exercise.sectionId === section.id)
        return (
          <section key={section.id} className="parent-preview__part" aria-labelledby={`preview-${section.id}`}>
            <p className="eyebrow">
              Part {index + 1} · section id {section.id}
            </p>
            <h2 id={`preview-${section.id}`}>{section.heading}</h2>
            {section.image ? (
              <img className="section__image" src={section.image.src} alt={section.image.alt} />
            ) : null}
            {section.audioUrl ? (
              <audio className="section__audio" controls preload="none" src={section.audioUrl} />
            ) : null}
            <p className="parent-preview__text">{section.text}</p>

            <ul className="parent-preview__questions">
              {exercises.map((exercise) => (
                <li key={exercise.id} className="parent-preview__question">
                  <p className="parent-preview__prompt">
                    <span className="pill">{exercise.type.replace('_', ' ')}</span> {exercise.prompt}
                  </p>
                  <p className="parent-preview__answer">
                    <strong>Answer:</strong> {answerKey(exercise)}
                  </p>
                  <p className="muted">{exercise.explanation}</p>
                  {exercise.hint ? <p className="subtle">Hint: {exercise.hint}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
