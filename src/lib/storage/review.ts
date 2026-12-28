import { todayKey } from '../dates'
import { db, type ReviewCard } from '../db'
import { scheduleCard, selectDueCards } from '../learning/leitner'
import { XP_PER_REVIEW_CARD } from '../learning/mastery'
import { addActivity, awardBadges } from './activity'

export async function listReviewCards(profileId: string): Promise<ReviewCard[]> {
  return db.review.where('profileId').equals(profileId).toArray()
}

/** Up to ten cards that are due, mixed across lessons. */
export function dueReviewCards(cards: ReviewCard[], today: string = todayKey()): ReviewCard[] {
  return selectDueCards(cards, today)
}

export async function countDueReviewCards(profileId: string): Promise<number> {
  const today = todayKey()
  const cards = await listReviewCards(profileId)
  return cards.filter((card) => card.dueAt <= today).length
}

export interface ReviewAnswerResult {
  card: ReviewCard
  xp: number
  newBadges: string[]
}

export async function recordReviewAnswer(
  profileId: string,
  card: ReviewCard,
  correct: boolean,
): Promise<ReviewAnswerResult> {
  const today = todayKey()
  const next = scheduleCard(card.box, correct, today)
  const xp = correct ? XP_PER_REVIEW_CARD : 0

  const updated = await db.transaction('rw', [db.review, db.activity], async () => {
    const nextCard: ReviewCard = {
      ...card,
      box: next.box,
      dueAt: next.dueAt,
      lastReviewedAt: new Date().toISOString(),
    }
    await db.review.put(nextCard)
    await addActivity(profileId, { reviewAnswered: 1, reviewCorrect: correct ? 1 : 0, xp }, today)
    return nextCard
  })

  // Badges are derived from all stored progress, so they are checked after the write commits.
  const newBadges = await awardBadges(profileId)
  return { card: updated, xp, newBadges }
}
