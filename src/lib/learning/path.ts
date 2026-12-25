import type { ClassId, LessonManifestEntry } from '../../content/schema'

export type CatalogEntry = LessonManifestEntry & { source: 'builtin' | 'custom' }

export type LessonNodeState = 'locked' | 'open' | 'completed' | 'mastered'

export interface PathLessonNode {
  entry: CatalogEntry
  state: LessonNodeState
  unlocked: boolean
  /** Index inside the whole subject path (1-based) for display. */
  position: number
}

export interface PathUnitNode {
  id: string
  title: string
  lessons: PathLessonNode[]
}

export interface ProgressSnapshot {
  completed: boolean
  mastered: boolean
}

export interface BuildPathOptions {
  classId: ClassId
  subjectId: string
  progress: Record<string, ProgressSnapshot | undefined>
  unlockAll: boolean
  /** Only show lessons the learner is allowed to see (checked ones). Defaults to true. */
  includeDrafts?: boolean
}

/**
 * Builds the vertical path for one subject: units in order, lessons in order.
 * The first lesson is always open; each later lesson opens once the one before it is completed,
 * unless a parent turned on "unlock all lessons".
 */
export function buildPath(entries: CatalogEntry[], options: BuildPathOptions): PathUnitNode[] {
  const { classId, subjectId, progress, unlockAll, includeDrafts = false } = options

  const ordered = entries
    .filter(
      (entry) =>
        entry.classId === classId &&
        entry.subjectId === subjectId &&
        entry.area === 'school' &&
        (includeDrafts || entry.status === 'checked'),
    )
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))

  const units: PathUnitNode[] = []
  let previousCompleted = true
  let position = 0

  for (const entry of ordered) {
    position += 1
    const snapshot = progress[entry.id]
    const completed = snapshot?.completed === true
    const unlocked = unlockAll || previousCompleted
    let state: LessonNodeState = 'locked'
    if (snapshot?.mastered) state = 'mastered'
    else if (completed) state = 'completed'
    else if (unlocked) state = 'open'

    let unit = units.find((candidate) => candidate.id === entry.unitId)
    if (!unit) {
      unit = { id: entry.unitId, title: entry.unitTitle, lessons: [] }
      units.push(unit)
    }
    unit.lessons.push({ entry, state, unlocked, position })
    previousCompleted = completed
  }

  return units
}

export function flattenPath(units: PathUnitNode[]): PathLessonNode[] {
  return units.flatMap((unit) => unit.lessons)
}

/** The lesson a "Continue" button should open: the first unlocked lesson that is not completed yet. */
export function findContinueLesson(units: PathUnitNode[]): PathLessonNode | null {
  const lessons = flattenPath(units)
  return (
    lessons.find((lesson) => lesson.unlocked && lesson.state === 'open') ??
    lessons.find((lesson) => lesson.unlocked && lesson.state === 'completed') ??
    null
  )
}

export function findNextLesson(units: PathUnitNode[], currentLessonId: string): PathLessonNode | null {
  const lessons = flattenPath(units)
  const index = lessons.findIndex((lesson) => lesson.entry.id === currentLessonId)
  if (index < 0) return null
  for (let cursor = index + 1; cursor < lessons.length; cursor += 1) {
    if (lessons[cursor].unlocked) return lessons[cursor]
  }
  return null
}

export interface SubjectProgressSummary {
  total: number
  completed: number
  mastered: number
  percent: number
  continueLesson: PathLessonNode | null
}

export function summariseSubjectProgress(units: PathUnitNode[]): SubjectProgressSummary {
  const lessons = flattenPath(units)
  const total = lessons.length
  const completed = lessons.filter((lesson) => lesson.state === 'completed' || lesson.state === 'mastered').length
  const mastered = lessons.filter((lesson) => lesson.state === 'mastered').length
  return {
    total,
    completed,
    mastered,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    continueLesson: findContinueLesson(units),
  }
}
