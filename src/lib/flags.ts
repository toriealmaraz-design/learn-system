/** Feature flags for unfinished expansion work. Defaults are OFF. Do not show "coming soon" UI. */
export const FEATURE_FLAGS = {
  guardianView: true,
  moreClasses: false, // beyond B4/B7 rollout focus
  unitTermTests: true,
  projects: false,
  certificates: true,
  offlineLessonPacks: true,
  localLanguages: false,
} as const

export type FeatureFlag = keyof typeof FEATURE_FLAGS

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURE_FLAGS[flag]
}
