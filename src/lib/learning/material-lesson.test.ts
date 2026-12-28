import { describe, expect, it } from 'vitest'
import { validateLesson, type Exercise } from '../../content/schema'
import { markResponse } from './marking'
import {
  analyzeMaterial,
  countWords,
  draftLessonFromMaterial,
  type DraftLessonOptions,
} from './material-lesson'

const options: DraftLessonOptions = {
  classId: 'B7',
  subjectId: 'science',
  order: 3,
}

const MARKDOWN_MATERIAL = `# Plants around us

Plants are living things. They need water, air and sunlight to grow well.

Plants need water, air and sunlight. Too much water can rot the roots.

## Parts of a plant

Roots: hold the plant in the soil and take in water
Stem: carry water up to the leaves
Leaves: make food for the plant using sunlight
Flowers: make seeds so new plants can grow

## How to plant a seed

1. Dig a small hole in the soil.
2. Put the seed inside the hole.
3. Cover the seed with soil.
4. Water the soil gently.
`

const PLAIN_MATERIAL = `A balanced diet gives the body the food it needs to work well.
It should include foods from different groups.

Fruits and vegetables give the body vitamins. They help the body
fight illness and stay strong.`

function exercisesOf(lesson: { exercises: Exercise[] }, type: Exercise['type']): Exercise[] {
  return lesson.exercises.filter((exercise) => exercise.type === type)
}

describe('analyzeMaterial', () => {
  it('splits Markdown notes into reading parts, definitions and steps', () => {
    const analysis = analyzeMaterial(MARKDOWN_MATERIAL)
    expect(analysis.title).toBe('Plants around us')
    expect(analysis.parts.map((part) => part.heading)).toEqual([
      'Plants around us',
      'Parts of a plant',
      'How to plant a seed',
    ])
    expect(analysis.pairCount).toBe(4)
    expect(analysis.stepCount).toBe(4)
    expect(analysis.parts[1].pairs[0]).toEqual({
      left: 'Roots',
      right: 'Hold the plant in the soil and take in water.',
    })
    expect(analysis.parts[0].text).toContain('Plants are living things.')
    expect(analysis.parts[2].steps).toHaveLength(4)
    expect(analysis.wordCount).toBeGreaterThan(40)
  })

  it('joins wrapped lines from pasted or PDF text into readable paragraphs', () => {
    const analysis = analyzeMaterial(PLAIN_MATERIAL)
    expect(analysis.parts).toHaveLength(1)
    expect(analysis.parts[0].text).toContain('They help the body fight illness and stay strong.')
    expect(analysis.parts[0].text).not.toContain('\nIt should')
    expect(analysis.title.length).toBeGreaterThan(2)
  })

  it('splits very long passages so a reading part stays short', () => {
    const sentence = 'Water moves through the soil and into the roots of the plant every day. '
    const analysis = analyzeMaterial(`# Water\n\n${sentence.repeat(16)}`)
    expect(analysis.parts.length).toBeGreaterThan(1)
    expect(analysis.parts[1].heading).toBe('Water (continued)')
    for (const part of analysis.parts) {
      expect(part.wordCount).toBeLessThanOrEqual(170)
    }
  })

  it('returns no parts for blank material', () => {
    expect(analyzeMaterial('   \n\n  ').parts).toHaveLength(0)
  })
})

describe('draftLessonFromMaterial', () => {
  it('drafts a schema-valid lesson with questions for every reading part', () => {
    const result = draftLessonFromMaterial(MARKDOWN_MATERIAL, { ...options, title: 'Plants and their parts' })
    expect(result.ok).toBe(true)
    if (!result.ok) return

    const { lesson } = result
    expect(validateLesson(lesson).ok).toBe(true)
    expect(lesson.id).toBe('b7-science-plants-and-their-parts')
    expect(lesson.status).toBe('draft')
    expect(lesson.classId).toBe('B7')
    expect(lesson.subjectId).toBe('science')
    expect(lesson.area).toBe('school')
    expect(lesson.order).toBe(3)
    expect(lesson.curriculumRef).toBe('')
    expect(lesson.sections).toHaveLength(3)
    expect(lesson.estimatedMinutes).toBeGreaterThanOrEqual(2)
    expect(lesson.estimatedMinutes).toBeLessThanOrEqual(30)
    expect(result.partRange).toEqual({ from: 1, to: 3 })
    expect(result.totalParts).toBe(3)

    const sectionIds = new Set(lesson.sections.map((section) => section.id))
    for (const section of lesson.sections) {
      expect(lesson.exercises.some((exercise) => exercise.sectionId === section.id)).toBe(true)
    }
    for (const exercise of lesson.exercises) {
      expect(sectionIds.has(exercise.sectionId)).toBe(true)
      expect(exercise.explanation.length).toBeGreaterThan(0)
    }
  })

  it('builds match pairs, multiple choice and ordering questions from structured notes', () => {
    const result = draftLessonFromMaterial(MARKDOWN_MATERIAL, options)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const { lesson } = result

    const pairs = exercisesOf(lesson, 'match_pairs')
    expect(pairs).toHaveLength(1)
    if (pairs[0].type !== 'match_pairs') throw new Error('expected match_pairs')
    expect(pairs[0].pairs).toHaveLength(4)
    expect(pairs[0].pairs[0].left).toBe('Roots')
    expect(pairs[0].sectionId).toBe('s2')

    const choice = exercisesOf(lesson, 'multiple_choice')
    expect(choice).toHaveLength(1)
    if (choice[0].type !== 'multiple_choice') throw new Error('expected multiple_choice')
    expect(choice[0].prompt).toContain('Roots')
    expect(choice[0].options).toContain(choice[0].answer)
    expect(choice[0].options.length).toBeGreaterThanOrEqual(3)

    const order = exercisesOf(lesson, 'put_in_order')
    expect(order).toHaveLength(1)
    if (order[0].type !== 'put_in_order') throw new Error('expected put_in_order')
    expect(order[0].items.map((item) => item.text)).toEqual([
      'Dig a small hole in the soil',
      'Put the seed inside the hole',
      'Cover the seed with soil',
      'Water the soil gently',
    ])
    expect(order[0].items.map((item) => item.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(order[0].sectionId).toBe('s3')
  })

  it('writes fill-in-the-blank questions that accept their own answer', () => {
    const result = draftLessonFromMaterial(MARKDOWN_MATERIAL, options)
    expect(result.ok).toBe(true)
    if (!result.ok) return

    const blanks = exercisesOf(result.lesson, 'fill_in_blank')
    expect(blanks.length).toBeGreaterThan(0)
    for (const exercise of blanks) {
      if (exercise.type !== 'fill_in_blank') throw new Error('expected fill_in_blank')
      expect(exercise.prompt).toContain('______')
      expect(exercise.prompt.startsWith('______')).toBe(false)
      expect(exercise.answers[0].length).toBeGreaterThanOrEqual(4)
      expect(markResponse(exercise, { type: 'fill_in_blank', value: exercise.answers[0] })).toMatchObject({
        correct: true,
      })
      expect(markResponse(exercise, { type: 'fill_in_blank', value: 'zzzz' }).correct).toBe(false)
    }
  })

  it('handles plain material without headings', () => {
    const result = draftLessonFromMaterial(PLAIN_MATERIAL, {
      classId: 'B4',
      subjectId: 'english',
      order: 1,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(validateLesson(result.lesson).ok).toBe(true)
    expect(result.lesson.sections).toHaveLength(1)
    expect(result.lesson.sections[0].heading.length).toBeGreaterThan(2)
    expect(result.lesson.exercises.length).toBeGreaterThan(0)
    expect(result.lesson.id.startsWith('b4-english-')).toBe(true)
  })

  it('refuses material that is too short to make a lesson', () => {
    const result = draftLessonFromMaterial('Plants need water.', options)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('not enough text')
  })

  it('drafts later parts and reports how many parts remain', () => {
    const headings = ['One', 'Two', 'Three', 'Four', 'Five', 'Six']
      .map(
        (name, index) =>
          `## ${name}\n\nLesson content number ${index + 1} explains how water moves from the soil into the roots of a plant every single day.`,
      )
      .join('\n\n')

    const first = draftLessonFromMaterial(headings, options)
    expect(first.ok).toBe(true)
    if (!first.ok) return
    expect(first.totalParts).toBe(6)
    expect(first.lesson.sections).toHaveLength(4)
    expect(first.partRange).toEqual({ from: 1, to: 4 })
    expect(first.message).toContain('2 more parts')

    const next = draftLessonFromMaterial(headings, { ...options, startPart: 5 })
    expect(next.ok).toBe(true)
    if (!next.ok) return
    expect(next.partRange).toEqual({ from: 5, to: 6 })
    expect(next.lesson.sections.map((section) => section.heading)).toEqual(['Five', 'Six'])
    expect(next.message).not.toContain('more part')

    const clamped = draftLessonFromMaterial(headings, { ...options, startPart: 99 })
    expect(clamped.ok).toBe(true)
    if (!clamped.ok) return
    expect(clamped.partRange).toEqual({ from: 6, to: 6 })
  })

  it('picks a fresh id when a lesson with the same title already exists', () => {
    const first = draftLessonFromMaterial(MARKDOWN_MATERIAL, { ...options, title: 'Plants' })
    expect(first.ok).toBe(true)
    if (!first.ok) return
    const second = draftLessonFromMaterial(MARKDOWN_MATERIAL, {
      ...options,
      title: 'Plants',
      existingIds: [first.lesson.id],
    })
    expect(second.ok).toBe(true)
    if (!second.ok) return
    expect(second.lesson.id).toBe(`${first.lesson.id}-2`)
  })

  it('keeps a long single section within the schema and question limits', () => {
    const text = `## Water in plants\n\n${'Water travels up the stem and reaches every leaf of the plant. '.repeat(14)}`
    const result = draftLessonFromMaterial(text, options)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(validateLesson(result.lesson).ok).toBe(true)
    expect(result.lesson.exercises.length).toBeLessThanOrEqual(result.lesson.sections.length * 4)
    for (const section of result.lesson.sections) {
      expect(countWords(section.text)).toBeLessThanOrEqual(170)
    }
  })

  it('turns bullet definitions and numbered steps written as 1) into questions', () => {
    const material = `## Keeping safe online

- Password: a secret word that keeps an account safe
- Link: a text you click to open another page
- Scam: a trick that tries to take your money

1) Think before you click a link.
2) Ask a grown-up if a message looks strange.
3) Never share your password with a friend.`

    const result = draftLessonFromMaterial(material, {
      classId: 'B7',
      subjectId: 'computing',
      order: 2,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(exercisesOf(result.lesson, 'match_pairs')).toHaveLength(1)
    expect(exercisesOf(result.lesson, 'multiple_choice')).toHaveLength(1)
    expect(exercisesOf(result.lesson, 'put_in_order')).toHaveLength(1)
  })
})
