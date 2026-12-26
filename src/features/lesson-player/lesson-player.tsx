import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { Loader } from '../../components/loader'
import { ProgressBar } from '../../components/progress-bar'
import { Tabs } from '../../components/tabs'
import { subjectById } from '../../content/catalog-meta'
import type { Lesson } from '../../content/schema'
import { db, progressId, type LessonProgress, type SessionOutcome } from '../../lib/db'
import { markResponse, type ExerciseResponse } from '../../lib/learning/marking'
import { buildPath, findNextLesson } from '../../lib/learning/path'
import { useActiveProfile } from '../../lib/profile-context'
import {
  completeLessonAttempt,
  recordExerciseAttempt,
  restartLessonAttempt,
  saveResumePosition,
  type SessionSummary,
} from '../../lib/storage/sessions'
import { useCatalog, useProgressMap } from '../../lib/storage/hooks'
import { readAloud, useReadAloud } from '../../lib/tts'
import { EndScreen } from './end-screen'
import { ExercisePane } from './exercise-pane'
import { SectionPane } from './section-pane'
import { buildSteps, resumeStepIndex, stepForSection, type LessonStep } from './session'
import './lesson-player.css'

const MIN_LEFT = 32
const MAX_LEFT = 68

function initialStepFor(steps: LessonStep[], record: LessonProgress | null): number {
  if (!record || record.finished) return 0
  const attempted = Object.keys(record.sessionOutcomes ?? {}).length > 0
  const movedOn = record.lastSectionIndex > 0 || record.lastExerciseIndex > 0
  if (!attempted && !movedOn) return 0
  return resumeStepIndex(steps, record.sessionOutcomes ?? {}, record.lastSectionIndex, record.lastExerciseIndex)
}

/** Loads the lesson JSON on demand, then hands over to the session view once saved progress is known. */
export function LessonPlayer() {
  const { lessonId = '' } = useParams()
  const { profileId } = useActiveProfile()
  const { loadLessonById } = useCatalog()

  const [loaded, setLoaded] = useState<{ id: string; lesson: Lesson | null } | null>(null)

  useEffect(() => {
    if (loaded?.id === lessonId) return
    let cancelled = false
    void loadLessonById(lessonId).then((result) => {
      if (!cancelled) setLoaded({ id: lessonId, lesson: result })
    })
    return () => {
      cancelled = true
    }
  }, [lessonId, loadLessonById, loaded?.id])

  const progressQuery = useLiveQuery(async () => {
    const record = await db.progress.get(progressId(profileId, lessonId))
    return { record: record ?? null }
  }, [profileId, lessonId])

  const loadedLesson = loaded?.id === lessonId ? loaded.lesson : undefined
  const lesson = loadedLesson && loadedLesson.status === 'draft' ? null : loadedLesson
  const record =
    progressQuery?.record && progressQuery.record.lessonId === lessonId ? progressQuery.record : null

  if (lesson === undefined || (lesson !== null && progressQuery === undefined)) {
    return (
      <div className="player player--message">
        <Loader label="Loading lesson..." />
      </div>
    )
  }

  if (lesson === null) {
    return (
      <div className="player player--message">
        <Card>
          <h1>Lesson not found</h1>
          <p className="muted">This lesson is not on this device yet.</p>
          <Link to="/home">Back to home</Link>
        </Card>
      </div>
    )
  }

  if (lesson.status === 'draft') {
    return (
      <div className="player player--message">
        <Card>
          <p className="eyebrow">Almost ready</p>
          <h1>This lesson is waiting for a grown-up to check it</h1>
          <p className="muted">
            Draft lessons can only be seen in the parent area until they are marked as checked.
          </p>
          <ButtonLink to="/home" variant="secondary">
            Back to home
          </ButtonLink>
        </Card>
      </div>
    )
  }

  return <LessonSession key={lesson.id} lesson={lesson} initialRecord={record} />
}

function LessonSession({
  lesson,
  initialRecord,
}: {
  lesson: Lesson
  initialRecord: LessonProgress | null
}) {
  const { profile, profileId, settings } = useActiveProfile()
  const { publishedEntries: entries } = useCatalog()
  const progressMap = useProgressMap(profileId)
  const { state: ttsState } = useReadAloud()

  const steps = useMemo(() => buildSteps(lesson), [lesson])
  const [stepIndex, setStepIndex] = useState(() => initialStepFor(steps, initialRecord))
  const [summary, setSummary] = useState<SessionSummary | null>(null)
  const [finishing, setFinishing] = useState(false)
  const [checking, setChecking] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const [mobileTab, setMobileTab] = useState<'learn' | 'practise'>('learn')
  const [leftPercent, setLeftPercent] = useState(50)

  const sessionStartRef = useRef<number | null>(null)
  const questionStartRef = useRef<number | null>(null)
  const panesRef = useRef<HTMLDivElement>(null)

  // Live progress: outcomes update as answers are checked.
  const progressQuery = useLiveQuery(async () => {
    const record = await db.progress.get(progressId(profileId, lesson.id))
    return { record: record ?? null }
  }, [profileId, lesson.id])

  useEffect(() => {
    return () => {
      readAloud.stop()
    }
  }, [])

  const outcomes: Record<string, SessionOutcome> = progressQuery?.record?.sessionOutcomes ?? {}
  const safeIndex = Math.min(stepIndex, Math.max(0, steps.length - 1))
  const activeStep: LessonStep | undefined = steps[safeIndex]
  const activeOutcome = activeStep ? outcomes[activeStep.exercise.id] : undefined
  const answeredCount = steps.filter((step) => Boolean(outcomes[step.exercise.id])).length
  const allAnswered = steps.length > 0 && answeredCount === steps.length
  const activeSectionIndex = activeStep
    ? activeStep.sectionIndex
    : Math.max(0, lesson.sections.length - 1)

  const nextLesson = useMemo(() => {
    const units = buildPath(entries, {
      classId: profile.classId,
      subjectId: lesson.subjectId,
      progress: progressMap,
      unlockAll: settings.unlockAll,
    })
    return findNextLesson(units, lesson.id)
  }, [entries, lesson.id, lesson.subjectId, profile.classId, progressMap, settings.unlockAll])

  const moveToStep = useCallback(
    (index: number) => {
      if (steps.length === 0) return
      const clamped = Math.min(Math.max(0, index), steps.length - 1)
      const previousSection = steps[safeIndex]?.sectionIndex
      const next = steps[clamped]
      setStepIndex(clamped)
      questionStartRef.current = null
      void saveResumePosition(profileId, lesson.id, next.sectionIndex, next.exerciseIndex)
      if (next.sectionIndex !== previousSection) setMobileTab('learn')
    },
    [lesson.id, profileId, safeIndex, steps],
  )

  const finishLesson = useCallback(async () => {
    if (finishing) return
    setFinishing(true)
    try {
      readAloud.stop()
      const elapsed = Date.now() - (sessionStartRef.current ?? Date.now())
      const sessionSummary = await completeLessonAttempt(profileId, lesson, elapsed)
      setSummary(sessionSummary)
      sessionStartRef.current = null
    } finally {
      setFinishing(false)
    }
  }, [finishing, lesson, profileId])

  function handleNext() {
    if (steps.length === 0) return
    readAloud.stop()
    if (safeIndex < steps.length - 1) {
      moveToStep(safeIndex + 1)
      return
    }
    if (!allAnswered) {
      const target = steps.findIndex((step) => !outcomes[step.exercise.id])
      if (target >= 0) moveToStep(target)
      return
    }
    void finishLesson()
  }

  function handleSelectSection(sectionIndex: number) {
    readAloud.stop()
    if (steps.length === 0) return
    moveToStep(stepForSection(steps, sectionIndex, outcomes))
    setMobileTab('learn')
  }

  async function handleCheck(response: ExerciseResponse) {
    if (!activeStep) return
    const tries = (activeOutcome?.tries ?? 0) + 1
    const correct = markResponse(activeStep.exercise, response).correct
    const timeMs = Date.now() - (questionStartRef.current ?? Date.now())
    setChecking(true)
    try {
      await recordExerciseAttempt({
        profileId,
        lessonId: lesson.id,
        sectionId: activeStep.sectionId,
        exerciseId: activeStep.exercise.id,
        exerciseType: activeStep.exercise.type,
        correct,
        tries,
        timeMs,
        sectionIndex: activeStep.sectionIndex,
        exerciseIndex: activeStep.exerciseIndex,
      })
      questionStartRef.current = null
      if (sessionStartRef.current === null) sessionStartRef.current = Date.now() - timeMs
    } finally {
      setChecking(false)
    }
  }

  async function handleRetry() {
    setRetrying(true)
    try {
      await restartLessonAttempt(profileId, lesson.id)
      setSummary(null)
      setStepIndex(0)
      sessionStartRef.current = null
      questionStartRef.current = null
      setMobileTab('learn')
    } finally {
      setRetrying(false)
    }
  }

  function handleDividerPointerDown(event: PointerEvent<HTMLDivElement>) {
    const container = panesRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    event.currentTarget.setPointerCapture(event.pointerId)
    const move = (moveEvent: globalThis.PointerEvent) => {
      const percent = ((moveEvent.clientX - rect.left) / rect.width) * 100
      setLeftPercent(Math.min(MAX_LEFT, Math.max(MIN_LEFT, Math.round(percent))))
    }
    const stop = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
  }

  function handleDividerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setLeftPercent((value) => Math.max(MIN_LEFT, value - 4))
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      setLeftPercent((value) => Math.min(MAX_LEFT, value + 4))
    }
  }

  const subject = subjectById(lesson.subjectId)
  const seed = `${profileId}:${lesson.id}`
  const isLastStep = safeIndex >= steps.length - 1
  const nextLabel = isLastStep ? (allAnswered ? 'Finish lesson' : 'Next question') : 'Next'

  return (
    <div className="player">
      <header className="player__bar">
        <Link to={`/subject/${lesson.subjectId}`} className="back-link" onClick={() => readAloud.stop()}>
          <Icon name="arrowLeft" size={18} />
          Exit lesson
        </Link>
        <div className="player__title-wrap">
          <p className="eyebrow">
            {subject?.name ?? lesson.subjectId} · {lesson.unit.title}
          </p>
          <h1 className="player__title">{lesson.title}</h1>
        </div>
        <div className="player__progress">
          <ProgressBar
            value={answeredCount}
            max={Math.max(1, steps.length)}
            label={`${answeredCount} of ${steps.length} questions answered`}
            showValue
            size="sm"
          />
        </div>
      </header>

      {ttsState.supported ? null : (
        <p className="player__note">
          Read-aloud is not available on this device, so the buttons that read text aloud are
          hidden. Everything can still be read on screen.
        </p>
      )}

      {summary ? (
        <main className="player__main player__main--end" id="lesson-main">
          <EndScreen
            lesson={lesson}
            summary={summary}
            nextLesson={nextLesson}
            onRetry={() => void handleRetry()}
            retrying={retrying}
          />
        </main>
      ) : (
        <>
          <div className="player__tabs">
            <Tabs
              idPrefix="player"
              label="Lesson panes"
              value={mobileTab}
              onChange={(id) => setMobileTab(id === 'practise' ? 'practise' : 'learn')}
              tabs={[
                { id: 'learn', label: 'Learn', icon: <Icon name="book" size={18} /> },
                { id: 'practise', label: 'Practise', icon: <Icon name="edit" size={18} /> },
              ]}
            />
          </div>

          <div
            className="player__panes"
            ref={panesRef}
            data-mobile-tab={mobileTab}
            style={{ ['--left-width' as string]: `${leftPercent}%` }}
            id="lesson-main"
          >
            <section className="pane pane--learn" aria-label="Lesson reading">
              <SectionPane
                lesson={lesson}
                activeIndex={activeSectionIndex}
                onSelect={handleSelectSection}
                settings={settings}
                profileId={profileId}
                readKeyPrefix={`section:${lesson.id}`}
              />
            </section>

            <div
              className="player__divider"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize reading and practice panes"
              aria-valuemin={MIN_LEFT}
              aria-valuemax={MAX_LEFT}
              aria-valuenow={leftPercent}
              tabIndex={0}
              onPointerDown={handleDividerPointerDown}
              onKeyDown={handleDividerKeyDown}
            >
              <span className="player__divider-grip" aria-hidden="true" />
            </div>

            <section className="pane pane--practise" aria-label="Practice">
              {activeStep ? (
                <ExercisePane
                  key={activeStep.exercise.id}
                  step={activeStep}
                  stepNumber={safeIndex + 1}
                  totalSteps={steps.length}
                  outcome={activeOutcome}
                  seed={seed}
                  settings={settings}
                  onCheck={handleCheck}
                  onNext={handleNext}
                  nextLabel={nextLabel}
                  nextDisabled={finishing}
                  busy={checking || finishing}
                />
              ) : (
                <p className="muted">This lesson has no questions yet.</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
