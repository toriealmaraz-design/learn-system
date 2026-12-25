import { addDays, daysBetween, isValidDateKey } from '../dates'

/**
 * Streaks count days the learner practised. Each stretch of 7 days may contain one missed day
 * without breaking the streak, so one busy day never wipes out the effort.
 * All dates are local 'YYYY-MM-DD' keys.
 */

const MAX_LOOKBACK_DAYS = 800
const GRACE_WINDOW_DAYS = 7

function validSorted(dates: Iterable<string>): string[] {
  const unique = new Set<string>()
  for (const date of dates) {
    if (isValidDateKey(date)) unique.add(date)
  }
  return [...unique].sort()
}

export function computeCurrentStreak(activeDates: Iterable<string>, today: string): number {
  const active = new Set(validSorted(activeDates))
  let streak = 0
  let missUsedAt: string | null = null
  let cursor = today

  for (let step = 0; step < MAX_LOOKBACK_DAYS; step += 1) {
    if (active.has(cursor)) {
      streak += 1
      cursor = addDays(cursor, -1)
      continue
    }
    if (cursor === today) {
      // Today is not over yet, so it cannot break a streak.
      cursor = addDays(cursor, -1)
      continue
    }
    if (active.size === 0) break
    if (missUsedAt === null || daysBetween(cursor, missUsedAt) >= GRACE_WINDOW_DAYS) {
      missUsedAt = cursor
      cursor = addDays(cursor, -1)
      continue
    }
    break
  }

  return streak
}

export function computeLongestStreak(activeDates: Iterable<string>, today: string): number {
  const dates = validSorted(activeDates).filter((date) => date <= today)
  if (dates.length === 0) return 0

  let longest = 1
  let run = 1
  let lastActive = dates[0]
  let missUsedAt: string | null = null

  for (let index = 1; index < dates.length; index += 1) {
    const date = dates[index]
    const gap = daysBetween(lastActive, date)
    if (gap === 1) {
      run += 1
    } else if (gap === 2 && (missUsedAt === null || daysBetween(missUsedAt, date) >= GRACE_WINDOW_DAYS)) {
      missUsedAt = addDays(date, -1)
      run += 1
    } else {
      run = 1
      missUsedAt = null
    }
    longest = Math.max(longest, run)
    lastActive = date
  }

  return longest
}
