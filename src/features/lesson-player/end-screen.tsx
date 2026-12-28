import { Button, ButtonLink } from '../../components/button'
import { Icon } from '../../components/icon'
import type { Lesson } from '../../content/schema'
import { badgeById } from '../../lib/learning/badges'
import { answerKey } from '../../lib/learning/marking'
import type { PathLessonNode } from '../../lib/learning/path'
import type { SessionSummary } from '../../lib/storage/sessions'

type EndScreenProps = {
  lesson: Lesson
  summary: SessionSummary
  nextLesson: PathLessonNode | null
  onRetry: () => void
  retrying: boolean
}

export function EndScreen({ lesson, summary, nextLesson, onRetry, retrying }: EndScreenProps) {
  const { result } = summary
  const missed = lesson.exercises.filter((exercise) => summary.missedExerciseIds.includes(exercise.id))
  const sectionTitle = new Map(lesson.sections.map((section) => [section.id, section.heading]))

  return (
    <div className="end">
      <section className="end__hero" aria-labelledby="end-title">
        <span className="end__trophy" aria-hidden="true">
          <Icon name="trophy" size={30} />
        </span>
        <p className="eyebrow">Lesson complete</p>
        <h2 id="end-title">
          {result.mastered ? 'You mastered this lesson' : 'Good work finishing'}
        </h2>

        <div className="end__score">
          <span className="end__score-value">{result.firstTryScore}%</span>
          <span className="end__score-label">
            right on the first try ({result.firstTryCorrect} of {result.total} questions)
          </span>
        </div>

        <p className="muted">
          {result.mastered
            ? '80% or more right on the first try is mastery. Keep an eye on Review to hold on to it.'
            : 'Mastery needs 80% right on the first try. Try the lesson again whenever you like — your best score is kept.'}
        </p>

        {summary.xp > 0 ? (
          <p className="end__xp">
            <Icon name="sparkles" size={18} /> +{summary.xp} XP
            {summary.reasons.length > 0 ? ` · ${summary.reasons.join(' · ')}` : ''}
          </p>
        ) : (
          <p className="subtle">
            No new XP this time. Repeating a lesson that is already mastered does not add XP;
            answering review questions when they are due does.
          </p>
        )}

        {summary.newBadges.length > 0 ? (
          <div className="end__badges">
            <p className="eyebrow">New badge{summary.newBadges.length === 1 ? '' : 's'}</p>
            <ul className="row">
              {summary.newBadges.map((badgeId) => {
                const badge = badgeById(badgeId)
                if (!badge) return null
                return (
                  <li key={badgeId} className="pill pill--brand">
                    <Icon name={badge.icon} size={16} />
                    {badge.name}
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="end__review" aria-labelledby="end-review-title">
        <h3 id="end-review-title">What to review</h3>
        {missed.length === 0 ? (
          <p className="muted">
            Nothing missed on the first try. That was a strong run — enjoy it.
          </p>
        ) : (
          <>
            <p className="muted">
              These are waiting in Review tomorrow, so you can practise them again. Here they are
              with the answers:
            </p>
            <ul className="end__missed">
              {missed.map((exercise) => (
                <li key={exercise.id} className="end__missed-item">
                  <p className="end__missed-section">
                    {sectionTitle.get(exercise.sectionId) ?? 'Lesson'}
                  </p>
                  <p className="end__missed-prompt">{exercise.prompt}</p>
                  <p className="end__missed-answer">
                    <strong>Answer:</strong> {answerKey(exercise)}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <div className="end__actions">
        {nextLesson ? (
          <ButtonLink
            to={`/lesson/${nextLesson.entry.id}`}
            size="lg"
            icon={<Icon name="arrowRight" size={18} />}
          >
            Next lesson: {nextLesson.entry.title}
          </ButtonLink>
        ) : null}
        <Button
          variant="secondary"
          size="lg"
          onClick={onRetry}
          disabled={retrying}
          icon={<Icon name="refresh" size={18} />}
        >
          {retrying ? 'Getting ready…' : 'Try this lesson again'}
        </Button>
        <ButtonLink to={`/subject/${lesson.subjectId}`} variant="ghost" size="lg">
          Back to the subject path
        </ButtonLink>
      </div>
    </div>
  )
}
