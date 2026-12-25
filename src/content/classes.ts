/** Class ids and labels. Kept apart from the Zod schema so screens do not load the validator. */

export const CLASS_IDS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9'] as const
export type ClassId = (typeof CLASS_IDS)[number]

/** Classes visible to learners in v1. Others remain in the system but hidden from enrolment UI. */
export const ACTIVE_CLASS_IDS: ClassId[] = ['B4', 'B7']

export const CLASS_LABELS: Record<ClassId, string> = {
  B1: 'Basic 1',
  B2: 'Basic 2',
  B3: 'Basic 3',
  B4: 'Basic 4',
  B5: 'Basic 5',
  B6: 'Basic 6',
  B7: 'JHS 1 (Basic 7)',
  B8: 'JHS 2 (Basic 8)',
  B9: 'JHS 3 (Basic 9)',
}
