/** Class ids and labels. Kept apart from the Zod schema so screens do not load the validator. */

export const CLASS_IDS = ['B4', 'B7'] as const
export type ClassId = (typeof CLASS_IDS)[number]

export const CLASS_LABELS: Record<ClassId, string> = {
  B4: 'Basic 4',
  B7: 'JHS 1 (Basic 7)',
}
