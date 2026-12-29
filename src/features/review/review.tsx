import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { ProgressBar } from '../../components/progress-bar'
import { useToast } from '../../components/toast'
import type { Exercise, Lesson, LessonSection } from '../../content/schema'
import { todayKey } from '../../lib/dates'
import { db, type ReviewCard, type SessionOutcome } from '../../lib/db'
import { selectDueCards } from '../../lib/learning/leitner'
import { markResponse, type ExerciseResponse } from '../../lib/learning/marking'
import { useActiveProfile } from '../../lib/profile-context'
import { useCatalog } from '../../lib/storage/hooks'
import { recordReviewAnswer } from '../../lib/storage/review'
import { addActiveMs } from '../../lib/storage/activity'
import { readAloud, useReadAloud } from '../../lib/tts'
import { ExercisePane } from '../lesson-player/exercise-pane'
import type { LessonStep } from '../lesson-player/session'
import './review.css'

type ReviewItem = {
  card: ReviewCard
  lesson: Lesson
  exercise: Exercise
  section: LessonSection
}

export function ReviewSession() {
  const { profileId, settings } = useActiveProfile()
  const { loadLessonById } = useCatalog()
  const toast = useToast()
  const { state: ttsState } = useReadAloud()
  const today = useMemo(() => todayKey(), [])

  const cardsQuery = useLiveQuery(async () => {
    const [cards, attempts] = await Promise.all([
      db.review.where('profileId').equals(profileId).toArray(),
      db.attempts.where('profileId').equals(profileId).toArray(),
    ])
    return { cards, attempts }
  }, [profileId])

  const [queue, setQueue] = useState<ReviewItem[] | null>(null)
  const [index, setIndex] = useState(0)
  const [outcomes, setOutcomes] = useState<Record<string, SessionOutcome>>({})
  const [correctCount, setCorrectCount] = useState(0)
  const [xpEarned, setXpEarned] = useState(0)
  const [finished, setFinished] = useState(false)
  const sessionStartRef = useRef<number | null>(null)

  useEffect(() => {
    sessionStartRef.current = Date.now()
  }, [])

  // Freeze the due cards once, so answering one does not reshuffle the session.
  useEffect(() => {
    if (!cardsQuery || queue !== null) return
    let cancelled = false
    const due = selectDueCards(cardsQuery.cards, today)
    void (async () => {
      const ids = [...new Set(due.map((card) => card.lessonId))]
      const lessons = await Promise.all(
        ids.map(async (id) => [id, await loadLessonById(id)] as const),
      )
      const lessonMap = new Map(lessons)
      const items: ReviewItem[] = []
      for (const card of due) {
        const lesson = lessonMap.get(card.lessonId)
        const exercise = lesson?.exercises.find((candidate) => candidate.id === card.exerciseId)
        const section = lesson?.sections.find((candidate) => candidate.id === card.sectionId)
        if (lesson && exercise && section) items.push({ card, lesson, exercise, section })
      }
      if (!cancelled) setQueue(items)
    })()
    return () => {
      cancelled = true
    }
  }, [cardsQuery, queue, today, loadLessonById])

  useEffect(() => {
    return () => {
      readAloud.stop()
    }
  }, [])

  const items = queue ?? []
  const current = items[index]
  const answered = Object.keys(outcomes).length
  const total = items.length

  async function handleCheck(response: ExerciseResponse) {
    if (!current) return
    const correct = markResponse(current.exercise, response).correct
    const outcome: SessionOutcome = {
      exerciseId: current.exercise.id,
      correct,
      firstTryCorrect: correct,
      // Stored as the second try so the pane shows the worked answer straight away when wrong.
      tries: correct ? 1 : 2,
    }
    setOutcomes((existing) => ({ ...existing, [current.card.id]: outcome }))
    const result = await recordReviewAnswer(profileId, current.card, correct)
    setXpEarned((value) => value + result.xp)
    if (correct) setCorrectCount((value) => value + 1)
    if (result.newBadges.length > 0) {
      toast.push(`New badge earned: ${result.newBadges.length}`, 'success')
    }
  }

  function handleNext() {
    readAloud.stop()
    if (index + 1 >= total) {
      setFinished(true)
      void addActiveMs(profileId, Date.now() - (sessionStartRef.current ?? Date.now()))
      return
    }
    setIndex((value) => value + 1)
  }

  if (queue === null) {
    return (
      <div className="page review">
        <p className="muted" role="status">
          Checking what is due…
        </p>
      </div>
    )
  }

  if (total === 0) {
    const nextDue = (cardsQuery?.cards ?? [])
      .map((c) => c.dueAt)
      .filter(Boolean)
      .sort()[0]
    return (
      <div className="page review">
        <nav aria-label="Breadcrumb">
          <Link to="/home" className="back-link">
            <Icon name="arrowLeft" size={18} />
            Home
          </Link>
        </nav>
        <Card className="review__empty">
          <span className="review__empty-icon" aria-hidden="true">
            <Icon name="review" size={26} />
          </span>
          <h1>Nothing to review right now</h1>
          <p className="muted">
            When you miss a question in a lesson, it comes here the next day. Answering it correctly
            moves it further away: 1 day, then 3 days, then 7 days, then 14 days. A wrong answer
            brings it back to tomorrow.
          </p>
          {nextDue ? <p className="muted" style={{ fontWeight: 600 }}>Next review due {nextDue}.</p> : null}
          <ButtonLink to="/home" variant="secondary">
            Back to home
          </ButtonLink>
        </Card>
      </div>
    )
  }

  if (finished) {
    return (
      <div className="page review">
        <div className="review__done">
          <span className="review__empty-icon" aria-hidden="true">
            <Icon name="check" size={26} />
          </span>
          <p className="eyebrow">Review complete</p>
          <h1>
            {correctCount} of {total} right
          </h1>
          <p className="muted">
            {xpEarned > 0 ? `You earned ${xpEarned} XP. ` : ''}
            {correctCount === total
              ? 'Every question answered correctly — they will come back later, not sooner.'
              : 'Questions you missed will come back tomorrow so you can try again.'}
          </p>

          <ul className="review__recap">
            {items.map((item) => {
              const outcome = outcomes[item.card.id]
              return (
                <li key={item.card.id} className="review__recap-item">
                  <span
                    className={`review__recap-mark${outcome?.correct ? ' review__recap-mark--right' : ''}`}
                    aria-hidden="true"
                  >
                    <Icon name={outcome?.correct ? 'check' : 'x'} size={16} />
                  </span>
                  <span className="review__recap-text">
                    <span className="review__recap-prompt">{item.exercise.prompt}</span>
                    <Link to={`/lesson/${item.lesson.id}`} className="review__recap-link">
                      Read again: {item.lesson.title} — {item.section.heading}
                    </Link>
                  </span>
                </li>
              )
            })}
          </ul>

          <div className="row">
            <ButtonLink to="/home" size="lg">
              Back to home
            </ButtonLink>
            <Button variant="secondary" size="lg" onClick={() => window.location.reload()}>
              Check for more
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const step: LessonStep = {
    exercise: current.exercise,
    sectionId: current.section.id,
    sectionIndex: 0,
    exerciseIndex: 0,
  }
  const outcome = outcomes[current.card.id]

  return (
    <div className="page review review--session">
      <header className="review__head">
        <div>
          <p className="eyebrow">Smart review</p>
          <h1>Remember it again</h1>
          <p className="muted">
            {answered} of {total} answered · {correctCount} right
            {xpEarned > 0 ? ` · +${xpEarned} XP` : ''}
          </p>
        </div>
        <div className="review__progress">
          <ProgressBar value={answered} max={total} label="Review progress" showValue size="sm" />
        </div>
        {items.length > 1 ? (
          <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            {Array.from(new Set(items.map((i) => i.lesson.subjectId))).map((sid) => (
              <span key={sid} className="pill" style={{ fontSize: 11 }}>
                {sid} · {items.filter((i) => i.lesson.subjectId === sid).length}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      {!ttsState.supported ? (
        <p className="player__note">Read-aloud is not available on this device.</p>
      ) : null}

      <div className="review__card">
        <p className="review__source">
          From <strong>{current.lesson.title}</strong> · {current.section.heading}
        </p>
        <ExercisePane
          key={current.card.id}
          step={step}
          stepNumber={index + 1}
          totalSteps={total}
          outcome={outcome}
          seed={`review:${profileId}:${current.card.id}:${today}`}
          settings={settings}
          onCheck={handleCheck}
          onNext={handleNext}
          nextLabel={index + 1 >= total ? 'Finish review' : 'Next question'}
          nextDisabled={false}
          busy={false}
        />
      </div>
    </div>
  )
}
