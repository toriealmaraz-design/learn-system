import type { IconName } from '../../components/icon'

export interface BadgeDefinition {
  id: string
  name: string
  description: string
  icon: IconName
  kind: 'effort' | 'mastery'
}

/** Badges celebrate effort and mastery only — nothing competitive, nothing timed. */
export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-lesson',
    name: 'First steps',
    description: 'Finished your first lesson.',
    icon: 'sparkles',
    kind: 'effort',
  },
  {
    id: 'five-lessons',
    name: 'Getting going',
    description: 'Finished five lessons.',
    icon: 'layers',
    kind: 'effort',
  },
  {
    id: 'ten-lessons',
    name: 'Ten strong',
    description: 'Finished ten lessons.',
    icon: 'trophy',
    kind: 'effort',
  },
  {
    id: 'streak-3',
    name: 'Three in a row',
    description: 'Practised on three days in a row.',
    icon: 'flame',
    kind: 'effort',
  },
  {
    id: 'streak-7',
    name: 'Week of work',
    description: 'Kept a week-long streak going.',
    icon: 'flame',
    kind: 'effort',
  },
  {
    id: 'review-10',
    name: 'Good memory',
    description: 'Answered ten review questions correctly.',
    icon: 'review',
    kind: 'effort',
  },
  {
    id: 'typing-pass',
    name: 'Keyboard starter',
    description: 'Passed a typing stage with at least 90% accuracy.',
    icon: 'keyboard',
    kind: 'effort',
  },
  {
    id: 'coding-pass',
    name: 'Code starter',
    description: 'Passed your first coding challenge.',
    icon: 'code',
    kind: 'effort',
  },
  {
    id: 'data-pass',
    name: 'Data starter',
    description: 'Finished your first data lab activity.',
    icon: 'chart',
    kind: 'effort',
  },
  {
    id: 'first-mastered',
    name: 'Sharp thinker',
    description: 'Mastered a lesson with 80% or more right on the first try.',
    icon: 'target',
    kind: 'mastery',
  },
  {
    id: 'five-mastered',
    name: 'Mastery five',
    description: 'Mastered five lessons.',
    icon: 'star',
    kind: 'mastery',
  },
]

export interface BadgeStats {
  lessonsCompleted: number
  lessonsMastered: number
  currentStreak: number
  reviewCorrect: number
  typingStagesPassed: number
  codingChallengesPassed: number
  dataActivitiesDone: number
}

export function badgeById(id: string): BadgeDefinition | undefined {
  return BADGES.find((badge) => badge.id === id)
}

const RULES: Record<string, (stats: BadgeStats) => boolean> = {
  'first-lesson': (stats) => stats.lessonsCompleted >= 1,
  'five-lessons': (stats) => stats.lessonsCompleted >= 5,
  'ten-lessons': (stats) => stats.lessonsCompleted >= 10,
  'streak-3': (stats) => stats.currentStreak >= 3,
  'streak-7': (stats) => stats.currentStreak >= 7,
  'review-10': (stats) => stats.reviewCorrect >= 10,
  'typing-pass': (stats) => stats.typingStagesPassed >= 1,
  'coding-pass': (stats) => stats.codingChallengesPassed >= 1,
  'data-pass': (stats) => stats.dataActivitiesDone >= 1,
  'first-mastered': (stats) => stats.lessonsMastered >= 1,
  'five-mastered': (stats) => stats.lessonsMastered >= 5,
}

export function eligibleBadges(stats: BadgeStats): string[] {
  return BADGES.filter((badge) => RULES[badge.id]?.(stats)).map((badge) => badge.id)
}
