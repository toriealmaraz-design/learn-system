import { dayId, db, type DayActivity } from '../db'
import { todayKey } from '../dates'
import { computeCurrentStreak } from '../learning/streak'
import { eligibleBadges, type BadgeStats } from '../learning/badges'

export type ActivityDelta = Partial<
  Pick<DayActivity, 'lessonsCompleted' | 'sessions' | 'reviewAnswered' | 'reviewCorrect' | 'xp' | 'activeMs'>
>

export function emptyDay(profileId: string, date: string): DayActivity {
  return {
    id: dayId(profileId, date),
    profileId,
    date,
    lessonsCompleted: 0,
    sessions: 0,
    reviewAnswered: 0,
    reviewCorrect: 0,
    xp: 0,
    activeMs: 0,
  }
}

export function applyDelta(existing: DayActivity | undefined, delta: ActivityDelta): DayActivity {
  if (!existing) return { ...emptyDay('', ''), ...delta } as DayActivity
  const next: DayActivity = { ...existing }
  for (const key of Object.keys(delta) as (keyof ActivityDelta)[]) {
    const value = delta[key]
    if (typeof value === 'number') next[key] = (next[key] ?? 0) + value
  }
  return next
}

export async function addActivity(
  profileId: string,
  delta: ActivityDelta,
  date: string = todayKey(),
): Promise<DayActivity> {
  return db.transaction('rw', db.activity, async () => {
    const id = dayId(profileId, date)
    const existing = await db.activity.get(id)
    const base = existing ?? emptyDay(profileId, date)
    const next: DayActivity = { ...base }
    for (const key of Object.keys(delta) as (keyof ActivityDelta)[]) {
      const value = delta[key]
      if (typeof value === 'number') next[key] = (next[key] ?? 0) + value
    }
    await db.activity.put(next)
    return next
  })
}

export async function addActiveMs(profileId: string, ms: number): Promise<void> {
  if (ms < 1000) return
  await addActivity(profileId, { activeMs: Math.round(ms) })
}

export async function listActivity(profileId: string): Promise<DayActivity[]> {
  return db.activity.where('profileId').equals(profileId).toArray()
}

/** A day counts towards a streak when at least one lesson, review or tech activity happened. */
export function activeDatesFrom(days: DayActivity[]): string[] {
  return days
    .filter(
      (day) =>
        day.lessonsCompleted > 0 ||
        day.sessions > 0 ||
        day.reviewAnswered > 0 ||
        day.activeMs >= 60_000 ||
        day.xp > 0,
    )
    .map((day) => day.date)
}

export function streakFromActivity(days: DayActivity[], today: string = todayKey()): number {
  return computeCurrentStreak(activeDatesFrom(days), today)
}

export async function computeBadgeStats(profileId: string): Promise<BadgeStats> {
  const [progress, activity, typing, coding, datalab] = await Promise.all([
    db.progress.where('profileId').equals(profileId).toArray(),
    listActivity(profileId),
    db.typing.where('profileId').equals(profileId).toArray(),
    db.coding.where('profileId').equals(profileId).toArray(),
    db.datalab.where('profileId').equals(profileId).toArray(),
  ])

  return {
    lessonsCompleted: progress.filter((item) => item.completed).length,
    lessonsMastered: progress.filter((item) => item.mastered).length,
    currentStreak: computeCurrentStreak(activeDatesFrom(activity), todayKey()),
    reviewCorrect: activity.reduce((sum, day) => sum + day.reviewCorrect, 0),
    typingStagesPassed: typing.filter((item) => item.passed).length,
    codingChallengesPassed: coding.filter((item) => item.passed).length,
    dataActivitiesDone: datalab.filter((item) => item.done).length,
  }
}

/** Awards any newly earned badges and returns their ids. */
export async function awardBadges(profileId: string): Promise<string[]> {
  const [stats, existing] = await Promise.all([
    computeBadgeStats(profileId),
    db.badges.where('profileId').equals(profileId).toArray(),
  ])
  const owned = new Set(existing.map((badge) => badge.badgeId))
  const earned = eligibleBadges(stats).filter((badgeId) => !owned.has(badgeId))
  if (earned.length === 0) return []

  const now = new Date().toISOString()
  await db.badges.bulkPut(
    earned.map((badgeId) => ({
      id: `${profileId}:${badgeId}`,
      profileId,
      badgeId,
      awardedAt: now,
    })),
  )
  return earned
}
