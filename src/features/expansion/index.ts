import type { FeatureFlag } from '../../lib/flags'

/** Expansion placeholders. Not user-facing; guarded by FEATURE_FLAGS (default OFF). */
export interface ExpansionModule {
  flag: FeatureFlag
  name: string
}

export const EXPANSION_MODULES: ExpansionModule[] = [
  { flag: 'guardianView', name: 'Guardian view' },
  { flag: 'moreClasses', name: 'More classes' },
  { flag: 'unitTermTests', name: 'Unit and term tests' },
  { flag: 'projects', name: 'Projects' },
  { flag: 'certificates', name: 'Certificates' },
  { flag: 'offlineLessonPacks', name: 'Offline lesson packs' },
  { flag: 'localLanguages', name: 'Local languages' },
]
