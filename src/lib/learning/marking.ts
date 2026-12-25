import type { Exercise } from '../../content/schema'
import { seededShuffle } from '../shuffle'
import { normaliseAnswer } from '../text'

export type ExerciseResponse =
  | { type: 'multiple_choice'; value: string }
  | { type: 'true_false'; value: boolean }
  | { type: 'fill_in_blank'; value: string }
  | { type: 'match_pairs'; value: { left: string; right: string }[] }
  | { type: 'put_in_order'; value: string[] }

export interface Marked {
  correct: boolean
  /** Human readable correct answer, shown in the worked answer and on the end screen. */
  workedAnswer: string
}

export function answerKey(exercise: Exercise): string {
  switch (exercise.type) {
    case 'multiple_choice':
      return exercise.answer
    case 'true_false':
      return exercise.answer ? 'True' : 'False'
    case 'fill_in_blank':
      return exercise.answers[0]
    case 'match_pairs':
      return exercise.pairs.map((pair) => `${pair.left} → ${pair.right}`).join('; ')
    case 'put_in_order':
      return exercise.items.map((item, index) => `${index + 1}. ${item.text}`).join('  ')
  }
}

export function markResponse(exercise: Exercise, response: ExerciseResponse): Marked {
  const workedAnswer = answerKey(exercise)

  switch (exercise.type) {
    case 'multiple_choice': {
      if (response.type !== 'multiple_choice') return { correct: false, workedAnswer }
      return { correct: response.value === exercise.answer, workedAnswer }
    }
    case 'true_false': {
      if (response.type !== 'true_false') return { correct: false, workedAnswer }
      return { correct: response.value === exercise.answer, workedAnswer }
    }
    case 'fill_in_blank': {
      if (response.type !== 'fill_in_blank') return { correct: false, workedAnswer }
      const given = normaliseAnswer(response.value)
      if (!given) return { correct: false, workedAnswer }
      const accepted = exercise.answers.map(normaliseAnswer)
      return { correct: accepted.includes(given), workedAnswer }
    }
    case 'match_pairs': {
      if (response.type !== 'match_pairs') return { correct: false, workedAnswer }
      const expected = new Map(exercise.pairs.map((pair) => [pair.left, pair.right]))
      const seenLefts = new Set<string>()
      const allGood =
        response.value.length === exercise.pairs.length &&
        response.value.every((pair) => {
          if (seenLefts.has(pair.left)) return false
          seenLefts.add(pair.left)
          return expected.get(pair.left) === pair.right
        })
      return { correct: allGood, workedAnswer }
    }
    case 'put_in_order': {
      if (response.type !== 'put_in_order') return { correct: false, workedAnswer }
      const expected = exercise.items.map((item) => item.id)
      const correct =
        response.value.length === expected.length &&
        response.value.every((id, index) => id === expected[index])
      return { correct, workedAnswer }
    }
  }
}

/** Options in the order a learner sees them. Shuffled per exercise, never with the answer always first. */
export function displayOptions(exercise: Exercise, sessionSeed: string): string[] {
  if (exercise.type !== 'multiple_choice') return []
  return seededShuffle(exercise.options, `${sessionSeed}:${exercise.id}:options`)
}

export function displayPairs(
  exercise: Exercise,
  sessionSeed: string,
): { left: string[]; right: string[] } {
  if (exercise.type !== 'match_pairs') return { left: [], right: [] }
  return {
    left: seededShuffle(
      exercise.pairs.map((pair) => pair.left),
      `${sessionSeed}:${exercise.id}:left`,
    ),
    right: seededShuffle(
      exercise.pairs.map((pair) => pair.right),
      `${sessionSeed}:${exercise.id}:right`,
    ),
  }
}

export function displayOrderItems(
  exercise: Exercise,
  sessionSeed: string,
): { id: string; text: string }[] {
  if (exercise.type !== 'put_in_order') return []
  const shuffled = seededShuffle(exercise.items, `${sessionSeed}:${exercise.id}:items`)
  // Avoid showing the answer already in order, which would make the exercise trivial.
  const alreadySolved = shuffled.every((item, index) => item.id === exercise.items[index].id)
  return alreadySolved && shuffled.length > 1 ? [...shuffled.slice(1), shuffled[0]] : shuffled
}

/** Friendly, specific feedback that explains why. */
export function feedbackFor(correct: boolean): string {
  return correct ? 'Yes, that is right!' : 'Not quite yet. Have another look.'
}

/** Text for the read-aloud button: the question plus its options or items in the order shown. */
export function buildSpokenPrompt(exercise: Exercise, sessionSeed: string): string {
  const prompt = exercise.prompt.replace(/_{2,}/g, 'blank')
  switch (exercise.type) {
    case 'multiple_choice': {
      const options = displayOptions(exercise, sessionSeed)
      const letters = ['A', 'B', 'C', 'D', 'E']
      const spoken = options.map((option, index) => `${letters[index] ?? index + 1}: ${option}`).join('. ')
      return `${prompt} Options. ${spoken}`
    }
    case 'true_false':
      return `${prompt} Is it true or false?`
    case 'fill_in_blank':
      return `${prompt} Type the missing word or number.`
    case 'match_pairs': {
      const pairs = displayPairs(exercise, sessionSeed)
      return `${prompt} On the left: ${pairs.left.join(', ')}. On the right: ${pairs.right.join(', ')}.`
    }
    case 'put_in_order': {
      const items = displayOrderItems(exercise, sessionSeed)
      return `${prompt} The steps are: ${items.map((item) => item.text).join('. ')}.`
    }
  }
}
