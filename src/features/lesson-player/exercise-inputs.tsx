import { useId, useState, type KeyboardEvent } from 'react'
import type {
  Exercise,
  FillInBlankExercise,
  MatchPairsExercise,
  MultipleChoiceExercise,
  PutInOrderExercise,
  TrueFalseExercise,
} from '../../content/schema'
import {
  displayOptions,
  displayOrderItems,
  displayPairs,
  type ExerciseResponse,
} from '../../lib/learning/marking'
import { Icon } from '../../components/icon'

export interface ExerciseInputProps<E extends Exercise = Exercise> {
  exercise: E
  seed: string
  response: ExerciseResponse | null
  onChange: (response: ExerciseResponse | null) => void
  onSubmit: () => void
  disabled?: boolean
}

export function ExerciseInput(props: ExerciseInputProps) {
  switch (props.exercise.type) {
    case 'multiple_choice':
      return <ChoiceInput {...(props as ExerciseInputProps<MultipleChoiceExercise>)} />
    case 'true_false':
      return <TrueFalseInput {...(props as ExerciseInputProps<TrueFalseExercise>)} />
    case 'fill_in_blank':
      return <FillBlankInput {...(props as ExerciseInputProps<FillInBlankExercise>)} />
    case 'match_pairs':
      return <MatchPairsInput {...(props as ExerciseInputProps<MatchPairsExercise>)} />
    case 'put_in_order':
      return <OrderInput {...(props as ExerciseInputProps<PutInOrderExercise>)} />
  }
}

function ChoiceInput({ exercise, seed, response, onChange, disabled }: ExerciseInputProps<MultipleChoiceExercise>) {
  const name = useId()
  const options = displayOptions(exercise, seed)
  const selected = response?.type === 'multiple_choice' ? response.value : null

  return (
    <div className="options" role="radiogroup" aria-label="Answer options">
      {options.map((option) => (
        <label key={option} className={`option${selected === option ? ' option--selected' : ''}`}>
          <input
            type="radio"
            className="sr-only"
            name={name}
            value={option}
            checked={selected === option}
            disabled={disabled}
            onChange={() => onChange({ type: 'multiple_choice', value: option })}
          />
          <span className="option__dot" aria-hidden="true" />
          <span className="option__text">{option}</span>
        </label>
      ))}
    </div>
  )
}

function TrueFalseInput({ exercise, response, onChange, disabled }: ExerciseInputProps<TrueFalseExercise>) {
  const name = useId()
  const selected = response?.type === 'true_false' ? response.value : null
  const options: { value: boolean; label: string }[] = [
    { value: true, label: 'True' },
    { value: false, label: 'False' },
  ]

  return (
    <div className="options options--row" role="radiogroup" aria-label="True or false">
      {options.map((option) => (
        <label
          key={option.label}
          className={`option option--big${selected === option.value ? ' option--selected' : ''}`}
        >
          <input
            type="radio"
            className="sr-only"
            name={name}
            checked={selected === option.value}
            disabled={disabled}
            onChange={() => onChange({ type: 'true_false', value: option.value })}
          />
          <span className="option__text">{option.label}</span>
        </label>
      ))}
      <span className="sr-only">Statement to judge: {exercise.prompt}</span>
    </div>
  )
}

function FillBlankInput({ response, onChange, onSubmit, disabled }: ExerciseInputProps<FillInBlankExercise>) {
  const id = useId()
  const value = response?.type === 'fill_in_blank' ? response.value : ''

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter confirms CJK composition in some IMEs, so never submit while composing.
    if (event.key !== 'Enter') return
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    event.preventDefault()
    if (value.trim().length > 0) onSubmit()
  }

  return (
    <div className="fill-blank">
      <label htmlFor={id} className="fill-blank__label">
        Your answer
      </label>
      <input
        id={id}
        className="input fill-blank__input"
        value={value}
        onChange={(event) => onChange({ type: 'fill_in_blank', value: event.target.value })}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        maxLength={60}
        autoComplete="off"
        autoCapitalize="sentences"
        spellCheck={false}
        placeholder="Type the word or number"
      />
    </div>
  )
}

function MatchPairsInput({ exercise, seed, response, onChange, disabled }: ExerciseInputProps<MatchPairsExercise>) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const columns = displayPairs(exercise, seed)
  const pairs = response?.type === 'match_pairs' ? response.value : []

  const usedLefts = new Set(pairs.map((pair) => pair.left))
  const usedRights = new Set(pairs.map((pair) => pair.right))

  function pickLeft(left: string) {
    if (disabled || usedLefts.has(left)) return
    setSelectedLeft(selectedLeft === left ? null : left)
  }

  function pickRight(right: string) {
    if (disabled || usedRights.has(right) || !selectedLeft) return
    onChange({ type: 'match_pairs', value: [...pairs, { left: selectedLeft, right }] })
    setSelectedLeft(null)
  }

  function removePair(index: number) {
    if (disabled) return
    onChange({ type: 'match_pairs', value: pairs.filter((_, position) => position !== index) })
  }

  return (
    <div className="match">
      <p className="match__hint" id="match-instructions">
        Tap a card on the left, then its partner on the right.
      </p>
      <div className="match__columns" aria-describedby="match-instructions">
        <div className="match__column" role="group" aria-label="Left column">
          {columns.left.map((left) => {
            const used = usedLefts.has(left)
            const active = selectedLeft === left
            return (
              <button
                key={left}
                type="button"
                className={`match__item${active ? ' match__item--selected' : ''}${used ? ' match__item--used' : ''}`}
                onClick={() => pickLeft(left)}
                aria-pressed={active}
                disabled={disabled || used}
              >
                {left}
              </button>
            )
          })}
        </div>
        <div className="match__column" role="group" aria-label="Right column">
          {columns.right.map((right) => {
            const used = usedRights.has(right)
            return (
              <button
                key={right}
                type="button"
                className={`match__item${used ? ' match__item--used' : ''}`}
                onClick={() => pickRight(right)}
                disabled={disabled || used || !selectedLeft}
              >
                {right}
              </button>
            )
          })}
        </div>
      </div>

      {pairs.length > 0 ? (
        <ul className="match__pairs" aria-label="Your pairs">
          {pairs.map((pair, index) => (
            <li key={`${pair.left}-${pair.right}`} className="match__pair">
              <span>
                {pair.left} <span aria-hidden="true">→</span>
                <span className="sr-only">matches</span> {pair.right}
              </span>
              <button
                type="button"
                className="match__remove"
                onClick={() => removePair(index)}
                disabled={disabled}
                aria-label={`Remove pair ${pair.left} with ${pair.right}`}
              >
                <Icon name="x" size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="subtle">No pairs yet.</p>
      )}
    </div>
  )
}

function OrderInput({ exercise, seed, response, onChange, disabled }: ExerciseInputProps<PutInOrderExercise>) {
  const items = displayOrderItems(exercise, seed)
  const chosen = response?.type === 'put_in_order' ? response.value : []
  const byId = new Map(items.map((item) => [item.id, item.text]))
  const remaining = items.filter((item) => !chosen.includes(item.id))

  function add(id: string) {
    if (disabled) return
    onChange({ type: 'put_in_order', value: [...chosen, id] })
  }

  function remove(id: string) {
    if (disabled) return
    onChange({ type: 'put_in_order', value: chosen.filter((entry) => entry !== id) })
  }

  return (
    <div className="order">
      <p className="order__hint" id="order-instructions">
        Tap the steps in the right order. Tap a step in your answer to take it out again.
      </p>

      <div className="order__pool" role="group" aria-label="Steps to put in order" aria-describedby="order-instructions">
        {remaining.length === 0 ? (
          <p className="subtle">All steps placed.</p>
        ) : (
          remaining.map((item) => (
            <button
              key={item.id}
              type="button"
              className="order__chip"
              onClick={() => add(item.id)}
              disabled={disabled}
            >
              {item.text}
            </button>
          ))
        )}
      </div>

      {chosen.length > 0 ? (
        <ol className="order__answer" aria-label="Your order">
          {chosen.map((id, index) => (
            <li key={id} className="order__step">
              <span className="order__number" aria-hidden="true">
                {index + 1}
              </span>
              <span className="order__text">
                <span className="sr-only">Step {index + 1}:</span> {byId.get(id) ?? id}
              </span>
              <button
                type="button"
                className="order__remove"
                onClick={() => remove(id)}
                disabled={disabled}
                aria-label={`Remove step ${index + 1}: ${byId.get(id) ?? id}`}
              >
                <Icon name="x" size={16} />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="subtle">Your order will appear here.</p>
      )}
    </div>
  )
}
