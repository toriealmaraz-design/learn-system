import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/button'
import { Icon } from '../../../components/icon'
import { ProgressBar } from '../../../components/progress-bar'
import { useToast } from '../../../components/toast'
import {
  FINGER_LABELS,
  KEYBOARD_ROWS,
  fingerForKey,
  isHomeRowKey,
  stagesForClass,
  type TypingStage,
} from '../../../content/typing'
import { useActiveProfile } from '../../../lib/profile-context'
import { useCatalog, useLessonProgressList, useTypingProgress } from '../../../lib/storage/hooks'
import { saveTypingStage } from '../../../lib/storage/tech'
import { splitSentences } from '../../../lib/text'
import {
  charStates,
  computeAccuracy,
  computeWpm,
  practiceSentences,
  stageUnlocked,
} from '../../../lib/typing'
import './typing-trainer.css'

interface Totals {
  keystrokes: number
  correct: number
  correctChars: number
  elapsedMs: number
}

const EMPTY_TOTALS: Totals = { keystrokes: 0, correct: 0, correctChars: 0, elapsedMs: 0 }

type Session = {
  mode: 'stage' | 'practice'
  stageId: string
  title: string
  description: string
  drills: string[]
  targetAccuracy: number
}

type AttemptResult = {
  accuracy: number
  wpm: number
  passed: boolean
  stageId: string
  practice: boolean
}

function detectTouchOnly(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches
}

export function TypingTrainer() {
  const { profile, profileId } = useActiveProfile()
  const toast = useToast()
  const { loadLessonById } = useCatalog()
  const typingProgress = useTypingProgress(profileId)
  const progressList = useLessonProgressList(profileId)
  const stages = useMemo(() => stagesForClass(profile.classId), [profile.classId])
  const [touchOnly] = useState(detectTouchOnly)

  const passedIds = useMemo(
    () => new Set(typingProgress.filter((item) => item.passed).map((item) => item.stageId)),
    [typingProgress],
  )
  const recordFor = (stageId: string) => typingProgress.find((item) => item.stageId === stageId)

  // Practice sentences come from reading the learner has already finished.
  const [lessonSentences, setLessonSentences] = useState<string[]>([])
  const completedKey = useMemo(
    () =>
      progressList
        .filter((item) => item.completed)
        .map((item) => item.lessonId)
        .sort()
        .join(','),
    [progressList],
  )

  useEffect(() => {
    if (!completedKey) return
    let cancelled = false
    void (async () => {
      const ids = completedKey.split(',')
      const lessons = await Promise.all(ids.map((id) => loadLessonById(id)))
      const sentences = lessons
        .filter((lesson) => lesson !== null)
        .flatMap((lesson) => lesson.sections.flatMap((section) => splitSentences(section.text)))
      if (!cancelled) setLessonSentences(practiceSentences(sentences, 4))
    })()
    return () => {
      cancelled = true
    }
  }, [completedKey, loadLessonById])

  const [session, setSession] = useState<Session | null>(null)
  const [result, setResult] = useState<AttemptResult | null>(null)

  if (session) {
    return (
      <TypingSession
        key={`${session.mode}:${session.stageId}`}
        session={session}
        onExit={() => {
          setSession(null)
          setResult(null)
        }}
        onResult={(nextResult, badges) => {
          setResult(nextResult)
          if (badges.length > 0) toast.push('New badge earned. Check it on your home page.', 'success')
        }}
        onNextStage={(stage) =>
          setSession({
            mode: 'stage',
            stageId: stage.id,
            title: stage.title,
            description: stage.description,
            drills: stage.drills,
            targetAccuracy: stage.targetAccuracy,
          })
        }
        stages={stages}
        passedIds={passedIds}
        profileId={profileId}
      />
    )
  }

  return (
    <div className="page typing">
      <nav aria-label="Breadcrumb">
        <Link to="/tech" className="back-link">
          <Icon name="arrowLeft" size={18} />
          Tech track
        </Link>
      </nav>

      <header className="typing__head">
        <p className="eyebrow">Tech track</p>
        <h1>Typing trainer</h1>
        <p className="muted">
          Accuracy comes first, speed comes later. Each stage unlocks the next when you reach 90%
          accuracy.
        </p>
      </header>

      {touchOnly ? (
        <p className="typing__notice" role="note">
          A physical keyboard works best for typing practice. On a touch screen the keyboard below
          is only a guide, so this trainer may be hard to use until you have a real keyboard.
        </p>
      ) : null}

      <section aria-labelledby="typing-stages-title" className="stack">
        <h2 id="typing-stages-title" className="typing__subtitle">
          Stages
        </h2>
        <ol className="typing-stages">
          {stages.map((stage, index) => {
            const record = recordFor(stage.id)
            const unlocked = stageUnlocked(stages, passedIds, index)
            return (
              <li key={stage.id}>
                <button
                  type="button"
                  className={`typing-stage${record?.passed ? ' typing-stage--passed' : ''}`}
                  disabled={!unlocked}
                  onClick={() =>
                    setSession({
                      mode: 'stage',
                      stageId: stage.id,
                      title: stage.title,
                      description: stage.description,
                      drills: stage.drills,
                      targetAccuracy: stage.targetAccuracy,
                    })
                  }
                >
                  <span className="typing-stage__marker" aria-hidden="true">
                    {record?.passed ? (
                      <Icon name="check" size={20} />
                    ) : unlocked ? (
                      <span>{index + 1}</span>
                    ) : (
                      <Icon name="lock" size={18} />
                    )}
                  </span>
                  <span className="typing-stage__body">
                    <span className="typing-stage__title">{stage.title}</span>
                    <span className="typing-stage__text">
                      {unlocked
                        ? stage.description
                        : `Pass “${stages[index - 1]?.title ?? 'the stage before'}” with 90% accuracy first.`}
                    </span>
                    {record ? (
                      <span className="typing-stage__best">
                        Best: {record.bestAccuracy}% accuracy · {record.bestWpm} WPM
                      </span>
                    ) : null}
                  </span>
                  {unlocked ? (
                    <span className="typing-stage__go" aria-hidden="true">
                      <Icon name="chevronRight" size={20} />
                    </span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ol>
      </section>

      <section aria-labelledby="typing-practice-title" className="stack">
        <h2 id="typing-practice-title" className="typing__subtitle">
          Practise with your reading
        </h2>
        {lessonSentences.length === 0 ? (
          <p className="muted">
            Finish a lesson and sentences from it will appear here for extra typing practice.
          </p>
        ) : (
          <div className="card typing__practice">
            <p className="muted">
              Type real sentences from lessons you have finished. This practice does not change
              your stage progress.
            </p>
            <Button
              variant="secondary"
              onClick={() =>
                setSession({
                  mode: 'practice',
                  stageId: 'lesson-sentences',
                  title: 'Sentences from your lessons',
                  description: 'Accuracy first. Tap the box and start typing the sentence you see.',
                  drills: lessonSentences,
                  targetAccuracy: 90,
                })
              }
            >
              Start sentence practice
            </Button>
          </div>
        )}
      </section>

      {result ? (
        <p className="subtle" role="status">
          Last attempt: {result.accuracy}% accuracy, {result.wpm} WPM.
        </p>
      ) : null}
    </div>
  )
}

function TypingSession({
  session,
  profileId,
  stages,
  passedIds,
  onExit,
  onResult,
  onNextStage,
}: {
  session: Session
  profileId: string
  stages: TypingStage[]
  passedIds: Set<string>
  onExit: () => void
  onResult: (result: AttemptResult, newBadges: string[]) => void
  onNextStage: (stage: TypingStage) => void
}) {
  const [drillIndex, setDrillIndex] = useState(0)
  const [typed, setTyped] = useState('')
  const [totals, setTotals] = useState<Totals>(EMPTY_TOTALS)
  const [result, setResult] = useState<AttemptResult | null>(null)
  const [saving, setSaving] = useState(false)
  const [drillStartAt, setDrillStartAt] = useState<number | null>(null)
  const [now, setNow] = useState<number>(() => Date.now())
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const target = session.drills[drillIndex] ?? ''

  useEffect(() => {
    inputRef.current?.focus()
  }, [drillIndex, session.stageId])

  useEffect(() => {
    if (result) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [result])

  const liveElapsed = totals.elapsedMs + (drillStartAt !== null ? Math.max(0, now - drillStartAt) : 0)
  const liveAccuracy = computeAccuracy(totals.keystrokes, totals.correct)
  const liveWpm = computeWpm(totals.correctChars, liveElapsed)

  function restart() {
    setDrillIndex(0)
    setTyped('')
    setTotals(EMPTY_TOTALS)
    setResult(null)
    setDrillStartAt(null)
  }

  async function finishAttempt(nextTotals: Totals) {
    setSaving(true)
    const accuracy = computeAccuracy(nextTotals.keystrokes, nextTotals.correct)
    const wpm = computeWpm(nextTotals.correctChars, nextTotals.elapsedMs)
    const passed = accuracy >= session.targetAccuracy
    const attemptResult: AttemptResult = {
      accuracy,
      wpm,
      passed,
      stageId: session.stageId,
      practice: session.mode === 'practice',
    }
    setResult(attemptResult)
    if (session.mode === 'stage') {
      const saved = await saveTypingStage(profileId, session.stageId, { accuracy, wpm })
      onResult({ ...attemptResult, passed: saved.passed }, saved.newBadges)
    }
    setSaving(false)
  }

  function handleChange(value: string) {
    if (result || saving) return
    if (value.length > target.length) return
    const startedAt = drillStartAt ?? Date.now()
    if (drillStartAt === null && value.length > 0) setDrillStartAt(startedAt)

    const added = value.length > typed.length ? value.length - typed.length : 0
    let correctAdded = 0
    for (let index = typed.length; index < value.length; index += 1) {
      if (value[index] === target[index]) correctAdded += 1
    }

    const nextTotals: Totals = {
      keystrokes: totals.keystrokes + added,
      correct: totals.correct + correctAdded,
      correctChars: totals.correctChars + correctAdded,
      elapsedMs: totals.elapsedMs,
    }
    setTyped(value)

    if (value === target) {
      const elapsed = Date.now() - startedAt
      const completed: Totals = { ...nextTotals, elapsedMs: nextTotals.elapsedMs + elapsed }
      setDrillStartAt(null)
      setNow(Date.now())
      if (drillIndex + 1 < session.drills.length) {
        setTotals(completed)
        setDrillIndex(drillIndex + 1)
        setTyped('')
      } else {
        setTotals(completed)
        void finishAttempt(completed)
      }
      return
    }
    setTotals(nextTotals)
  }

  const states = charStates(target, typed)
  const nextChar = target[typed.length]
  const nextKey = nextChar ? nextChar.toLowerCase() : undefined
  const nextIsUpper = nextChar ? nextChar !== nextKey : false
  const nextFinger = nextKey ? FINGER_LABELS[fingerForKey(nextKey)] : ''

  const currentStageIndex = stages.findIndex((stage) => stage.id === session.stageId)
  const nextStage =
    currentStageIndex >= 0 && stageUnlocked(stages, new Set([...passedIds, session.stageId]), currentStageIndex + 1)
      ? stages[currentStageIndex + 1]
      : undefined

  return (
    <div className="page typing typing--session">
      <div className="row">
        <Button variant="ghost" size="sm" onClick={onExit} icon={<Icon name="arrowLeft" size={18} />}>
          All stages
        </Button>
      </div>

      <header className="typing__head">
        <p className="eyebrow">
          {session.mode === 'stage'
            ? `Stage ${currentStageIndex + 1} of ${stages.length}`
            : 'Extra practice'}
        </p>
        <h1>{session.title}</h1>
        <p className="muted">{session.description}</p>
      </header>

      {!result ? (
        <>
          <div className="typing__stats">
            <div className="typing__stat typing__stat--main">
              <span className="typing__stat-value">{liveAccuracy}%</span>
              <span className="typing__stat-label">accuracy</span>
            </div>
            <div className="typing__stat">
              <span className="typing__stat-value">{liveWpm}</span>
              <span className="typing__stat-label">WPM</span>
            </div>
            <div className="typing__stat typing__stat--wide">
              <ProgressBar
                value={drillIndex}
                max={session.drills.length}
                label={`Drill ${drillIndex + 1} of ${session.drills.length}`}
                showValue
                size="sm"
              />
            </div>
          </div>

          <div className="typing__drill">
            <p className="typing__target" aria-label={`Text to type: ${target}`}>
              {[...target].map((char, index) => {
                const state = states[index]
                const isCursor = index === typed.length
                return (
                  <span
                    key={`${index}-${char}`}
                    className={`drill-char drill-char--${state}${isCursor ? ' drill-char--cursor' : ''}`}
                    aria-hidden="true"
                  >
                    {char === ' ' ? '\u00a0' : char}
                  </span>
                )
              })}
            </p>

            <textarea
              ref={inputRef}
              className="typing__input"
              value={typed}
              onChange={(event) => handleChange(event.target.value)}
              onPaste={(event) => event.preventDefault()}
              aria-label="Type the text you see above"
              rows={2}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              placeholder="Tap here and start typing…"
            />
          </div>

          <div className="typing__guide">
            <div className="keyboard" aria-hidden="true">
              {KEYBOARD_ROWS.map((row, rowIndex) => (
                <div className="keyboard__row" key={rowIndex}>
                  {[...row].map((key) => (
                    <span
                      key={key}
                      className={`key${key === nextKey ? ' key--next' : ''}${isHomeRowKey(key) ? ' key--home' : ''}`}
                    >
                      {key.toUpperCase()}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            {nextChar && nextKey ? (
              <p className="typing__finger">
                Next key: <kbd>{nextIsUpper ? nextChar : nextKey.toUpperCase()}</kbd> —{' '}
                {nextIsUpper ? 'hold Shift and use your ' : 'use your '}
                {nextFinger}.
              </p>
            ) : (
              <p className="typing__finger">Drill complete.</p>
            )}
          </div>
        </>
      ) : null}

      {result ? (
        <div className="card typing__result" role="status">
          <h2>
            {result.passed
              ? session.mode === 'practice'
                ? 'Nice practice!'
                : 'Stage passed!'
              : 'Keep going — accuracy first'}
          </h2>
          <p className="typing__result-scores">
            <span>
              <strong>{result.accuracy}%</strong> accuracy
            </span>
            <span>
              <strong>{result.wpm}</strong> WPM
            </span>
          </p>
          <p className="muted">
            {result.passed
              ? session.mode === 'practice'
                ? 'You reached the accuracy target on sentences from your lessons.'
                : nextStage
                  ? `“${nextStage.title}” is now unlocked.`
                  : 'You have passed every typing stage. Keep practising to stay sharp.'
              : `You need ${session.targetAccuracy}% accuracy to pass. Slow down a little and try again — accuracy comes first.`}
          </p>
          <div className="row">
            <Button onClick={restart} icon={<Icon name="refresh" size={18} />}>
              Try again
            </Button>
            {result.passed && session.mode === 'stage' && nextStage ? (
              <Button
                variant="secondary"
                onClick={() => onNextStage(nextStage)}
                icon={<Icon name="arrowRight" size={18} />}
              >
                Start {nextStage.title}
              </Button>
            ) : null}
            <Button variant="ghost" onClick={onExit}>
              All stages
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
