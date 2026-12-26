/** Feature flags for unfinished expansion work. Defaults are OFF. Do not show "coming soon" UI. */
export const FEATURE_FLAGS = {
  guardianView: false,
  moreClasses: false, // beyond B4/B7 rollout focus
  unitTermTests: false,
  projects: false,
  certificates: false,
  offlineLessonPacks: false,
  localLanguages: false,
} as const

export type FeatureFlag = keyof typeof FEATURE_FLAGS

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURE_FLAGS[flag]
}
