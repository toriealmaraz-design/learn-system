import { addDays } from '../dates'
import { REVIEW_SESSION_LIMIT } from './mastery'

/**
 * Leitner boxes for smart review:
 * box 1 -> review tomorrow, box 2 -> 3 days, box 3 -> 7 days, box 4 -> 14 days.
 * A missed question enters box 1. A correct review moves the card up one box.
 * A wrong review sends the card back to box 1.
 */

export const LEITNER_INTERVALS = [1, 3, 7, 14] as const
export const MAX_REVIEW_BOX = LEITNER_INTERVALS.length
export type ReviewBox = 1 | 2 | 3 | 4

export interface ScheduledReview {
  box: ReviewBox
  dueAt: string
}

function boxNumber(value: number): ReviewBox {
  const clamped = Math.min(MAX_REVIEW_BOX, Math.max(1, Math.round(value)))
  return clamped as ReviewBox
}

export function reviewIntervalDays(box: number): number {
  return LEITNER_INTERVALS[boxNumber(box) - 1]
}

/**
 * Works out the next box and due date.
 * `previousBox` is null when the question is entering review for the first time.
 * A first-time miss goes to box 1 and is due tomorrow. A correct answer on a card moves it up.
 */
export function scheduleCard(
  previousBox: number | null,
  correct: boolean,
  today: string,
): ScheduledReview {
  if (!correct) {
    return { box: 1, dueAt: addDays(today, 1) }
  }
  if (previousBox === null) {
    // Should only happen on a first-try correct answer, which never needs a review card.
    return { box: 1, dueAt: addDays(today, reviewIntervalDays(1)) }
  }
  const box = boxNumber(Math.min(MAX_REVIEW_BOX, previousBox + 1))
  return { box, dueAt: addDays(today, reviewIntervalDays(box)) }
}

export interface DueCardLike {
  id: string
  lessonId: string
  exerciseId: string
  box: number
  dueAt: string
}

export function isDue(card: { dueAt: string }, today: string): boolean {
  return card.dueAt <= today
}

/**
 * Picks at most `limit` cards that are due, oldest first, then interleaves lessons so a
 * review session mixes subjects instead of drilling one lesson in a row.
 */
export function selectDueCards<T extends DueCardLike>(
  cards: T[],
  today: string,
  limit: number = REVIEW_SESSION_LIMIT,
): T[] {
  const due = cards
    .filter((card) => isDue(card, today))
    .sort(
      (a, b) => a.dueAt.localeCompare(b.dueAt) || a.box - b.box || a.exerciseId.localeCompare(b.exerciseId),
    )

  const queues = new Map<string, T[]>()
  for (const card of due) {
    const queue = queues.get(card.lessonId) ?? []
    if (queue.length === 0) queues.set(card.lessonId, queue)
    queue.push(card)
  }

  const mixed: T[] = []
  const groups = [...queues.values()]
  let cursor = 0
  while (mixed.length < limit && groups.some((group) => group.length > 0)) {
    const group = groups[cursor % groups.length]
    const next = group.shift()
    if (next) mixed.push(next)
    cursor += 1
  }
  return mixed.slice(0, limit)
}
