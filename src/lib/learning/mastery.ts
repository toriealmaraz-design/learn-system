/** Mastery, XP and daily-goal rules. Pure functions, easy to test. */

export const MASTERY_THRESHOLD = 80
export const XP_FIRST_COMPLETION = 20
export const XP_FIRST_MASTERY = 10
export const XP_IMPROVED = 5
export const XP_PER_REVIEW_CARD = 2
export const REVIEW_SESSION_LIMIT = 10
export const DAILY_GOAL_OPTIONS = [1, 2, 3] as const
export type DailyGoal = (typeof DAILY_GOAL_OPTIONS)[number]
export const MAX_DAILY_GOAL = DAILY_GOAL_OPTIONS[DAILY_GOAL_OPTIONS.length - 1]

export interface FinalOutcome {
  exerciseId: string
  /** Whether the learner got it right in the end. */
  correct: boolean
  /** Whether the very first try was correct. */
  firstTryCorrect: boolean
}

export interface LessonResult {
  total: number
  attempted: number
  firstTryCorrect: number
  /** Percentage of all exercises in the lesson answered correctly at the first try. */
  firstTryScore: number
  completed: boolean
  mastered: boolean
}

/**
 * A lesson is completed when every exercise has been attempted.
 * It is mastered when at least 80% of the lesson's exercises were right on the first try.
 */
export function summariseLesson(totalExercises: number, outcomes: FinalOutcome[]): LessonResult {
  const unique = new Map<string, FinalOutcome>()
  for (const outcome of outcomes) unique.set(outcome.exerciseId, outcome)

  const attempted = unique.size
  const firstTryCorrect = [...unique.values()].filter((outcome) => outcome.firstTryCorrect).length
  const total = Math.max(0, totalExercises)
  const firstTryScore = total > 0 ? Math.round((firstTryCorrect / total) * 100) : 0
  const completed = total > 0 && attempted >= total
  const mastered = completed && firstTryScore >= MASTERY_THRESHOLD

  return { total, attempted, firstTryCorrect, firstTryScore, completed, mastered }
}

export interface PreviousLessonState {
  completed: boolean
  mastered: boolean
  firstTryScore: number
}

export interface XpAward {
  xp: number
  reasons: string[]
}

/**
 * XP rules (deliberately hard to farm):
 * - finishing a lesson for the first time: +20, plus +10 if it is mastered straight away
 * - a lesson that is already mastered never gives XP again (review cards are the way to earn
 *   XP from mastered material, and each card can only be reviewed when it is due)
 * - a lesson that is completed but not yet mastered can earn +10 for newly reaching mastery,
 *   and +5 once for a first-try score that improves by at least 10 points
 * - repeating a lesson without improving earns nothing
 */
export function xpForLesson(previous: PreviousLessonState | null, result: LessonResult): XpAward {
  if (!result.completed) return { xp: 0, reasons: [] }
  if (previous?.mastered) return { xp: 0, reasons: [] }

  const reasons: string[] = []
  let xp = 0

  if (!previous?.completed) {
    xp += XP_FIRST_COMPLETION
    reasons.push(`Finished the lesson +${XP_FIRST_COMPLETION}`)
    if (result.mastered) {
      xp += XP_FIRST_MASTERY
      reasons.push(`Mastered it first time +${XP_FIRST_MASTERY}`)
    }
    return { xp, reasons }
  }

  if (result.mastered) {
    xp += XP_FIRST_MASTERY
    reasons.push(`Reached mastery +${XP_FIRST_MASTERY}`)
  }
  if (result.firstTryScore >= previous.firstTryScore + 10) {
    xp += XP_IMPROVED
    reasons.push(`Beat your best score +${XP_IMPROVED}`)
  }
  return { xp, reasons }
}

export function isGoalMet(lessonsCompletedToday: number, dailyGoal: number): boolean {
  return lessonsCompletedToday >= dailyGoal
}

export function clampDailyGoal(value: number): DailyGoal {
  if (value <= 1) return 1
  if (value >= 3) return 3
  return Math.round(value) as DailyGoal
}
