/** Class ids and labels — full Basic through SHS progression for long-term use. */

export const CLASS_IDS = [
  'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9',
  'SHS1', 'SHS2', 'SHS3',
] as const

export type ClassId = (typeof CLASS_IDS)[number]

/**
 * Classes open for learner enrolment by default.
 * Admin can still assign any CLASS_IDS level. Expand ACTIVE_CLASS_IDS as content is checked.
 */
export const ACTIVE_CLASS_IDS: ClassId[] = [
  'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9',
  'SHS1', 'SHS2', 'SHS3',
]

export const CLASS_LABELS: Record<ClassId, string> = {
  B1: 'Primary 1 (Basic 1)',
  B2: 'Primary 2 (Basic 2)',
  B3: 'Primary 3 (Basic 3)',
  B4: 'Primary 4 (Basic 4)',
  B5: 'Primary 5 (Basic 5)',
  B6: 'Primary 6 (Basic 6)',
  B7: 'JHS 1 (Basic 7)',
  B8: 'JHS 2 (Basic 8)',
  B9: 'JHS 3 (Basic 9)',
  SHS1: 'SHS 1',
  SHS2: 'SHS 2',
  SHS3: 'SHS 3',
}

/** Band for filters and dashboards */
export const CLASS_BAND: Record<ClassId, 'primary' | 'jhs' | 'shs'> = {
  B1: 'primary', B2: 'primary', B3: 'primary', B4: 'primary', B5: 'primary', B6: 'primary',
  B7: 'jhs', B8: 'jhs', B9: 'jhs',
  SHS1: 'shs', SHS2: 'shs', SHS3: 'shs',
}

/** Ordered graduation path (next class after completing current). */
export const GRADUATION_NEXT: Partial<Record<ClassId, ClassId>> = {
  B1: 'B2', B2: 'B3', B3: 'B4', B4: 'B5', B5: 'B6', B6: 'B7',
  B7: 'B8', B8: 'B9', B9: 'SHS1',
  SHS1: 'SHS2', SHS2: 'SHS3',
}

export function classLevelLabel(level: string): string {
  return CLASS_LABELS[level as ClassId] ?? level
}

export function nextClass(level: ClassId): ClassId | null {
  return GRADUATION_NEXT[level] ?? null
}

export function isValidClassId(value: string): value is ClassId {
  return (CLASS_IDS as readonly string[]).includes(value)
}
