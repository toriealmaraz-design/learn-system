/** Expansion features are now permanent parts of the app. */
export const FEATURE_FLAGS = {
  guardianView: true,
  moreClasses: true,
  unitTermTests: true,
  projects: true,
  certificates: true,
  offlineLessonPacks: true,
  localLanguages: true,
} as const

export type FeatureFlag = keyof typeof FEATURE_FLAGS

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURE_FLAGS[flag]
}
