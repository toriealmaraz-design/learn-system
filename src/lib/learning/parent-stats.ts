/** Aggregations shown to a parent: weak topics, totals and recent activity. */

export interface AttemptLike {
  lessonId: string
  exerciseId: string
  correct: boolean
  firstTry: boolean
  at: string
  timeMs: number
}

export interface WeakTopic {
  lessonId: string
  firstTryAttempts: number
  firstTryMisses: number
  /** Percentage of first tries that were correct. */
  accuracy: number
}

/** Lessons where first-try answers are missed most often, worst first. */
export function weakTopics(attempts: AttemptLike[], limit = 5): WeakTopic[] {
  const byLesson = new Map<string, { attempts: number; misses: number }>()
  for (const attempt of attempts) {
    if (!attempt.firstTry) continue
    const bucket = byLesson.get(attempt.lessonId) ?? { attempts: 0, misses: 0 }
    bucket.attempts += 1
    if (!attempt.correct) bucket.misses += 1
    byLesson.set(attempt.lessonId, bucket)
  }

  return [...byLesson.entries()]
    .map(([lessonId, bucket]) => ({
      lessonId,
      firstTryAttempts: bucket.attempts,
      firstTryMisses: bucket.misses,
      accuracy: Math.round(((bucket.attempts - bucket.misses) / bucket.attempts) * 100),
    }))
    .filter((topic) => topic.firstTryMisses > 0)
    .sort((a, b) => a.accuracy - b.accuracy || b.firstTryMisses - a.firstTryMisses)
    .slice(0, limit)
}

export function totalActiveMs(days: { activeMs: number }[]): number {
  return days.reduce((sum, day) => sum + day.activeMs, 0)
}
