import { describe, expect, it } from 'vitest'
import type { CatalogEntry } from './path'
import {
  buildPath,
  findContinueLesson,
  findNextLesson,
  flattenPath,
  summariseSubjectProgress,
} from './path'

function entry(overrides: Partial<CatalogEntry> & { id: string; order: number }): CatalogEntry {
  return {
    file: `${overrides.id}.json`,
    classId: 'B4',
    area: 'school',
    subjectId: 'science',
    unitId: 'unit-1',
    unitTitle: 'Unit one',
    title: overrides.id,
    objective: 'Objective',
    status: 'checked',
    estimatedMinutes: 8,
    sectionCount: 2,
    exerciseCount: 4,
    source: 'builtin',
    ...overrides,
  }
}

const entries: CatalogEntry[] = [
  entry({ id: 'b4-science-1', order: 1, unitId: 'u1', unitTitle: 'Living things' }),
  entry({ id: 'b4-science-2', order: 2, unitId: 'u1', unitTitle: 'Living things' }),
  entry({ id: 'b4-science-3', order: 3, unitId: 'u2', unitTitle: 'Plants' }),
  entry({ id: 'b4-science-draft', order: 4, status: 'draft' }),
  entry({ id: 'b7-science-1', order: 1, classId: 'B7' }),
  entry({ id: 'b4-maths-1', order: 1, subjectId: 'maths' }),
]

describe('buildPath', () => {
  it('shows only the class and subject asked for, grouped by unit in order', () => {
    const units = buildPath(entries, {
      classId: 'B4',
      subjectId: 'science',
      progress: {},
      unlockAll: false,
    })
    expect(units.map((unit) => unit.title)).toEqual(['Living things', 'Plants'])
    expect(flattenPath(units).map((lesson) => lesson.entry.id)).toEqual([
      'b4-science-1',
      'b4-science-2',
      'b4-science-3',
    ])
  })

  it('hides drafts from learners', () => {
    const units = buildPath(entries, { classId: 'B4', subjectId: 'science', progress: {}, unlockAll: false })
    expect(flattenPath(units).some((lesson) => lesson.entry.id === 'b4-science-draft')).toBe(false)

    const withDrafts = buildPath(entries, {
      classId: 'B4',
      subjectId: 'science',
      progress: {},
      unlockAll: false,
      includeDrafts: true,
    })
    expect(flattenPath(withDrafts).some((lesson) => lesson.entry.id === 'b4-science-draft')).toBe(true)
  })

  it('opens the first lesson and locks the rest until the one before is completed', () => {
    const units = buildPath(entries, { classId: 'B4', subjectId: 'science', progress: {}, unlockAll: false })
    expect(flattenPath(units).map((lesson) => lesson.state)).toEqual(['open', 'locked', 'locked'])

    const afterFirst = buildPath(entries, {
      classId: 'B4',
      subjectId: 'science',
      progress: { 'b4-science-1': { completed: true, mastered: false } },
      unlockAll: false,
    })
    expect(flattenPath(afterFirst).map((lesson) => lesson.state)).toEqual(['completed', 'open', 'locked'])

    const afterMastery = buildPath(entries, {
      classId: 'B4',
      subjectId: 'science',
      progress: {
        'b4-science-1': { completed: true, mastered: true },
        'b4-science-2': { completed: true, mastered: false },
      },
      unlockAll: false,
    })
    expect(flattenPath(afterMastery).map((lesson) => lesson.state)).toEqual(['mastered', 'completed', 'open'])
  })

  it('unlocks every lesson when a parent turns that on', () => {
    const units = buildPath(entries, { classId: 'B4', subjectId: 'science', progress: {}, unlockAll: true })
    expect(flattenPath(units).every((lesson) => lesson.unlocked)).toBe(true)
    expect(flattenPath(units).map((lesson) => lesson.state)).toEqual(['open', 'open', 'open'])
  })
})

describe('continue and next', () => {
  it('continues at the first open lesson', () => {
    const units = buildPath(entries, {
      classId: 'B4',
      subjectId: 'science',
      progress: { 'b4-science-1': { completed: true, mastered: true } },
      unlockAll: false,
    })
    expect(findContinueLesson(units)?.entry.id).toBe('b4-science-2')
    expect(findNextLesson(units, 'b4-science-1')?.entry.id).toBe('b4-science-2')
  })

  it('does not offer a locked next lesson', () => {
    const units = buildPath(entries, { classId: 'B4', subjectId: 'science', progress: {}, unlockAll: false })
    expect(findNextLesson(units, 'b4-science-1')).toBeNull()
  })

  it('summarises progress for the subject card', () => {
    const units = buildPath(entries, {
      classId: 'B4',
      subjectId: 'science',
      progress: {
        'b4-science-1': { completed: true, mastered: true },
        'b4-science-2': { completed: true, mastered: false },
      },
      unlockAll: false,
    })
    const summary = summariseSubjectProgress(units)
    expect(summary).toMatchObject({ total: 3, completed: 2, mastered: 1, percent: 67 })
    expect(summary.continueLesson?.entry.id).toBe('b4-science-3')
  })
})
