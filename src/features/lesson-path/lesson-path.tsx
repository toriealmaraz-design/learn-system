import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { ProgressBar } from '../../components/progress-bar'
import { subjectById } from '../../content/catalog-meta'
import { CLASS_LABELS } from '../../content/classes'
import {
  buildPath,
  summariseSubjectProgress,
  type PathLessonNode,
} from '../../lib/learning/path'
import { useActiveProfile } from '../../lib/profile-context'
import { useCatalog, useProgressMap } from '../../lib/storage/hooks'
import './lesson-path.css'

const STATE_LABEL: Record<PathLessonNode['state'], string> = {
  locked: 'Locked',
  open: 'Ready to start',
  completed: 'Completed',
  mastered: 'Mastered',
}

export function LessonPath() {
  const { subjectId = '' } = useParams()
  const { profile, profileId, settings } = useActiveProfile()
  const { publishedEntries: entries, ready } = useCatalog()
  const progressMap = useProgressMap(profileId)
  const subject = subjectById(subjectId)

  const units = useMemo(
    () =>
      subject
        ? buildPath(entries, {
            classId: profile.classId,
            subjectId: subject.id,
            progress: progressMap,
            unlockAll: settings.unlockAll,
          })
        : [],
    [entries, profile.classId, progressMap, settings.unlockAll, subject],
  )
  const summary = useMemo(() => summariseSubjectProgress(units), [units])

  if (!subject) {
    return (
      <div className="page path">
        <Card>
          <h1>Subject not found</h1>
          <p className="muted">That subject is not part of Study Portal.</p>
          <Link to="/home">Back to home</Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="page path">
      <nav aria-label="Breadcrumb" className="path__crumbs">
        <Link to="/home" className="back-link">
          <Icon name="arrowLeft" size={18} />
          Home
        </Link>
      </nav>

      <header className="path__head">
        <span className={`subject-tile subject-tile--${subject.accent}`} aria-hidden="true">
          <Icon name={subject.icon} size={28} />
        </span>
        <div className="path__heading">
          <p className="eyebrow">
            {profile.classId} · {CLASS_LABELS[profile.classId]}
          </p>
          <h1>{subject.name}</h1>
          <p className="muted">{subject.blurb}</p>
        </div>
      </header>

      {!ready ? (
        <p className="muted" role="status">
          Loading lessons…
        </p>
      ) : null}

      {ready && summary.total === 0 ? (
        <Card>
          <h2>Lessons coming soon</h2>
          <p className="muted">
            There are no checked lessons for {subject.name} in {profile.classId} yet. A parent can add
            one from the parent area.
          </p>
          <Link to="/home">Choose another subject</Link>
        </Card>
      ) : null}

      {summary.total > 0 ? (
        <Card className="path__summary">
          <div className="path__summary-row">
            <div>
              <p className="eyebrow">Your progress</p>
              <p className="path__summary-count">
                {summary.completed} of {summary.total} lessons done
              </p>
            </div>
            <p className="path__summary-meta muted">
              {summary.mastered} mastered · {summary.total - summary.completed} to go
            </p>
          </div>
          <ProgressBar
            value={summary.completed}
            max={summary.total}
            label={`${subject.name} progress`}
            showValue
          />
        </Card>
      ) : null}

      {units.map((unit, unitIndex) => (
        <section key={unit.id} className="unit" aria-labelledby={`unit-${unit.id}`}>
          <p className="eyebrow">Unit {unitIndex + 1}</p>
          <h2 id={`unit-${unit.id}`} className="unit__title">
            {unit.title}
          </h2>
          <ol className="path-list">
            {unit.lessons.map((lesson) => (
              <li key={lesson.entry.id} className="path-list__item">
                <LessonRow lesson={lesson} />
              </li>
            ))}
          </ol>
        </section>
      ))}

      {settings.unlockAll && summary.total > 0 ? (
        <p className="subtle">A grown-up has unlocked every lesson in this subject.</p>
      ) : null}
    </div>
  )
}

function LessonRow({ lesson }: { lesson: PathLessonNode }) {
  const { entry, state, unlocked, position } = lesson
  const meta = `${entry.exerciseCount} question${entry.exerciseCount === 1 ? '' : 's'} · about ${entry.estimatedMinutes} min`

  const marker =
    state === 'mastered' ? (
      <Icon name="star" size={20} />
    ) : state === 'completed' ? (
      <Icon name="check" size={20} />
    ) : state === 'locked' ? (
      <Icon name="lock" size={18} />
    ) : (
      <span>{position}</span>
    )

  const body = (
    <>
      <span className="path-node__marker" aria-hidden="true">
        {marker}
      </span>
      <span className="path-node__body">
        <span className="path-node__title">{entry.title}</span>
        <span className="path-node__meta">{meta}</span>
        <span className="path-node__state">{STATE_LABEL[state]}</span>
      </span>
      {unlocked ? (
        <span className="path-node__go" aria-hidden="true">
          <Icon name="chevronRight" size={20} />
        </span>
      ) : null}
    </>
  )

  if (!unlocked) {
    return (
      <div className="path-node path-node--locked" aria-disabled="true">
        {body}
      </div>
    )
  }

  return (
    <Link
      to={`/lesson/${entry.id}`}
      className={`path-node path-node--${state}`}
      aria-label={`${entry.title}. ${meta}. ${STATE_LABEL[state]}.`}
    >
      {body}
    </Link>
  )
}
