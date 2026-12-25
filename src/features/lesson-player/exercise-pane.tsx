import { useState } from 'react'
import { Button } from '../../components/button'
import { Icon } from '../../components/icon'
import type { Exercise } from '../../content/schema'
import type { SessionOutcome } from '../../lib/db'
import {
  answerKey,
  buildSpokenPrompt,
  feedbackFor,
  type ExerciseResponse,
} from '../../lib/learning/marking'
import type { ProfileSettings } from '../../lib/storage/settings'
import { useReadAloud } from '../../lib/tts'
import { ExerciseInput } from './exercise-inputs'
import type { LessonStep } from './session'

type Status = 'open' | 'hint' | 'solved' | 'worked'

function statusFor(outcome: SessionOutcome | undefined): Status {
  if (!outcome) return 'open'
  if (outcome.correct) return 'solved'
  if (outcome.tries >= 2) return 'worked'
  return 'hint'
}

export function isResponseComplete(exercise: Exercise, response: ExerciseResponse | null): boolean {
  if (!response || response.type !== exercise.type) return false
  switch (exercise.type) {
    case 'multiple_choice':
      return response.type === 'multiple_choice' && response.value.length > 0
    case 'true_false':
      return response.type === 'true_false'
    case 'fill_in_blank':
      return response.type === 'fill_in_blank' && response.value.trim().length > 0
    case 'match_pairs':
      return response.type === 'match_pairs' && response.value.length === exercise.pairs.length
    case 'put_in_order':
      return response.type === 'put_in_order' && response.value.length === exercise.items.length
  }
}

const FALLBACK_HINT = 'Look back at the reading on the left. The clue you need is in there.'

type ExercisePaneProps = {
  step: LessonStep
  stepNumber: number
  totalSteps: number
  outcome?: SessionOutcome
  seed: string
  settings: ProfileSettings
  onCheck: (response: ExerciseResponse) => Promise<void>
  onNext: () => void
  nextLabel: string
  nextDisabled: boolean
  busy: boolean
}

export function ExercisePane({
  step,
  stepNumber,
  totalSteps,
  outcome,
  seed,
  settings,
  onCheck,
  onNext,
  nextLabel,
  nextDisabled,
  busy,
}: ExercisePaneProps) {
  const { exercise } = step
  const [response, setResponse] = useState<ExerciseResponse | null>(null)
  const [checking, setChecking] = useState(false)
  const { state, playText } = useReadAloud()

  const status = statusFor(outcome)
  const complete = isResponseComplete(exercise, response)
  const locked = status === 'solved' || status === 'worked'
  const readKey = `question:${exercise.id}`
  const readingThis = state.speaking && state.key === readKey

  function read(text: string) {
    playText(text, { rate: settings.ttsRate, voiceURI: settings.ttsVoiceURI, key: readKey })
  }

  async function handleCheck() {
    if (!response || !complete || checking || busy || locked) return
    setChecking(true)
    try {
      await onCheck(response)
    } finally {
      setChecking(false)
    }
  }

  const workedAnswer = answerKey(exercise)
  const explanation = exercise.explanation
  const firstTry = outcome?.firstTryCorrect === true

  return (
    <div className="exercise">
      <div className="exercise__head">
        <p className="eyebrow">
          Question {stepNumber} of {totalSteps}
        </p>
        {state.supported ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => read(buildSpokenPrompt(exercise, seed))}
            icon={<Icon name="volume" size={18} />}
          >
            {readingThis ? 'Reading…' : 'Read question'}
          </Button>
        ) : null}
      </div>

      <h2 className="exercise__prompt" id={`prompt-${exercise.id}`}>
        {exercise.prompt}
      </h2>

      {!locked ? (
        <div className="exercise__body" aria-describedby={`prompt-${exercise.id}`}>
          <ExerciseInput
            exercise={exercise}
            seed={seed}
            response={response}
            onChange={setResponse}
            onSubmit={() => void handleCheck()}
            disabled={checking || busy}
          />

          {status === 'hint' ? (
            <div className="feedback feedback--hint" role="status">
              <p className="feedback__title">
                <Icon name="lightbulb" size={18} /> {feedbackFor(false)}
              </p>
              <p>{exercise.hint ?? FALLBACK_HINT}</p>
            </div>
          ) : null}

          <div className="exercise__actions">
            <Button
              onClick={() => void handleCheck()}
              disabled={!complete || checking || busy}
              size="lg"
              icon={<Icon name="check" size={18} />}
            >
              {checking ? 'Checking…' : status === 'hint' ? 'Try again' : 'Check answer'}
            </Button>
          </div>
        </div>
      ) : null}

      {status === 'solved' ? (
        <div className="feedback feedback--correct" role="status">
          <p className="feedback__title">
            <Icon name="check" size={18} /> {feedbackFor(true)}
          </p>
          {!firstTry ? (
            <p className="feedback__note">
              You got there after a second look. Working it out again is how it sticks.
            </p>
          ) : null}
          <p>{explanation}</p>
          {state.supported ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => read(`${feedbackFor(true)} ${explanation}`)}
              icon={<Icon name="volume" size={16} />}
            >
              Read feedback
            </Button>
          ) : null}
        </div>
      ) : null}

      {status === 'worked' ? (
        <div className="feedback feedback--worked" role="status">
          <p className="feedback__title">
            <Icon name="lightbulb" size={18} /> Let’s look at this one together
          </p>
          <p>
            <strong>The answer:</strong> {workedAnswer}
          </p>
          <p>{explanation}</p>
          {state.supported ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => read(`The answer is ${workedAnswer}. ${explanation}`)}
              icon={<Icon name="volume" size={16} />}
            >
              Read feedback
            </Button>
          ) : null}
        </div>
      ) : null}

      {locked ? (
        <div className="exercise__actions">
          <Button onClick={onNext} disabled={nextDisabled || busy} size="lg" icon={<Icon name="arrowRight" size={18} />}>
            {nextLabel}
          </Button>
        </div>
      ) : null}

    </div>
  )
}
