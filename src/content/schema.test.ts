import { describe, expect, it } from 'vitest'
import manifest from './lessons/manifest.json'
import { manifestEntryFromLesson } from './manifest-entry'
import { lessonSchema, validateLesson, type LessonManifestEntry } from './schema'
import { mergeCatalog } from './catalog'

const lessonFiles = import.meta.glob<{ default: unknown }>('./lessons/*.json', { eager: true })

/** A loose copy of a valid lesson, so tests can bend it into broken shapes. */
function makeLesson() {
  const lesson: {
    id: string
    classId: string
    area: string
    subjectId: string
    unit: { id: string; title: string }
    order: number
    title: string
    objective: string
    curriculumRef: string
    status: 'draft' | 'checked'
    estimatedMinutes: number
    sections: { id: string; heading: string; text: string }[]
    exercises: Record<string, unknown>[]
  } = {
    id: 'sample-lesson',
    classId: 'B4',
    area: 'school',
    subjectId: 'science',
    unit: { id: 'unit-one', title: 'Unit one' },
    order: 1,
    title: 'A sample lesson',
    objective: 'Learners can do the thing.',
    curriculumRef: '',
    status: 'draft',
    estimatedMinutes: 8,
    sections: [{ id: 's1', heading: 'Start', text: 'Some text to read.' }],
    exercises: [
      {
        id: 'q1',
        sectionId: 's1',
        type: 'multiple_choice',
        prompt: 'Pick one',
        options: ['A', 'B'],
        answer: 'A',
        explanation: 'Because A.',
      },
    ],
  }
  return lesson
}

describe('lessonSchema', () => {
  it('accepts a complete lesson', () => {
    const result = validateLesson(makeLesson())
    expect(result.ok).toBe(true)
  })

  it('rejects a multiple choice answer that is not one of the options', () => {
    const broken = makeLesson()
    broken.exercises[0].answer = 'C'
    const result = lessonSchema.safeParse(broken)
    expect(result.success).toBe(false)
    if (!result.success) {
      const issue = result.error.issues[0]
      expect(issue.path.join('.')).toContain('exercises.0.answer')
      expect(issue.message).toContain('one of the options')
    }
  })

  it('rejects a question that points at a section that does not exist', () => {
    const broken = makeLesson()
    broken.exercises[0].sectionId = 's9'
    const result = validateLesson(broken)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.issues.some((issue) => issue.message.includes('No section with id "s9"'))).toBe(true)
    }
  })

  it('rejects a section with no practice questions', () => {
    const broken = makeLesson()
    broken.sections.push({ id: 's2', heading: 'Extra', text: 'No questions here.' })
    const result = validateLesson(broken)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.issues.some((issue) => issue.path === 'sections.1.id')).toBe(true)
    }
  })

  it('rejects duplicate exercise ids and bad slugs', () => {
    const broken = makeLesson()
    broken.exercises.push({ ...broken.exercises[0] })
    const result = validateLesson(broken)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.issues.some((issue) => issue.message.includes('Exercise ids must be unique'))).toBe(true)
    }

    const badId = makeLesson()
    badId.sections[0].id = 'Section One'
    expect(validateLesson(badId).ok).toBe(false)
  })

  it('accepts every exercise type', () => {
    const lesson = makeLesson()
    lesson.exercises.push(
      {
        id: 'q2',
        sectionId: 's1',
        type: 'true_false',
        prompt: 'Is it true?',
        answer: false,
        explanation: 'It is false.',
      },
      {
        id: 'q3',
        sectionId: 's1',
        type: 'fill_in_blank',
        prompt: 'The ______ is blue.',
        answers: ['sky'],
        explanation: 'The sky is blue.',
      },
      {
        id: 'q4',
        sectionId: 's1',
        type: 'match_pairs',
        prompt: 'Match them',
        pairs: [
          { left: 'One', right: '1' },
          { left: 'Two', right: '2' },
        ],
        explanation: 'Numbers.',
      },
      {
        id: 'q5',
        sectionId: 's1',
        type: 'put_in_order',
        prompt: 'Order them',
        items: [
          { id: 'a', text: 'First' },
          { id: 'b', text: 'Second' },
          { id: 'c', text: 'Third' },
        ],
        explanation: 'In order.',
      },
    )
    expect(validateLesson(lesson).ok).toBe(true)
  })
})

describe('the lesson library', () => {
  const lessons = Object.entries(lessonFiles)
    .filter(([path]) => !path.endsWith('manifest.json'))
    .map(([path, module]) => ({ path, value: module.default }))

  it('has one valid lesson per file', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(16)
    for (const { path } of lessons) {
      expect(path).toMatch(/^\.\/lessons\/[a-z0-9-]+\.json$/)
    }
    for (const { value } of lessons) {
      const result = lessonSchema.safeParse(value)
      if (!result.success) {
        throw new Error(`Invalid lesson: ${JSON.stringify(result.error.issues)}`)
      }
    }
  })

  it('keeps the two marked samples as drafts for a parent to check', () => {
    const drafts = lessons
      .map(({ value }) => lessonSchema.safeParse(value))
      .filter((result) => result.success && result.data.status === 'draft')
      .map((result) => (result.success ? result.data.id : ''))
      .sort()
    expect(drafts).toEqual(expect.arrayContaining(['b4-science-living-and-non-living', 'b7-computing-input-output']))
    expect(drafts).toEqual((manifest as LessonManifestEntry[]).filter(entry => entry.status === 'draft').map(entry => entry.id).sort())
  })

  it('matches the generated manifest', () => {
    const entries = (manifest as LessonManifestEntry[]).map((entry) => entry.id).sort()
    const ids = lessons
      .map(({ value }) => (lessonSchema.safeParse(value).success ? (value as { id: string }).id : ''))
      .sort()
    expect(entries).toEqual(ids)
    for (const { value } of lessons) {
      const parsed = lessonSchema.parse(value)
      const entry = manifestEntryFromLesson(parsed, `${parsed.id}.json`)
      expect(entry.exerciseCount).toBe(parsed.exercises.length)
      expect(entry.sectionCount).toBe(parsed.sections.length)
    }
  })

  it('lets a parent status override replace a built-in draft', () => {
    const merged = mergeCatalog([], [{ id: 'b4-science-living-and-non-living', status: 'checked' }])
    const entry = merged.find((item) => item.id === 'b4-science-living-and-non-living')
    expect(entry?.status).toBe('checked')
    expect(entry?.source).toBe('builtin')
  })
})
