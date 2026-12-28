import { z } from 'zod'
import { CLASS_IDS } from './classes.ts'
import type { ClassId } from './classes.ts'

export type { ClassId } from './classes.ts'

/**
 * Content model: Class -> Subject -> Unit -> Lesson.
 * Every lesson lives in its own JSON file and is validated against this schema
 * both in the app (imports) and by `npm run check:content`.
 * Keep this file free of app imports: scripts/check-content.ts runs it in Node.
 */

export const AREAS = ['school', 'tech'] as const
export type Area = (typeof AREAS)[number]

export const LESSON_STATUSES = ['draft', 'checked'] as const
export type LessonStatus = (typeof LESSON_STATUSES)[number]

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens')

const text = z.string().trim().min(1, 'Needs some text')

const baseExercise = {
  id: slug,
  sectionId: slug,
  prompt: text,
  explanation: text,
  hint: text.optional(),
}

const multipleChoiceSchema = z
  .object({
    ...baseExercise,
    type: z.literal('multiple_choice'),
    options: z.array(text).min(2, 'Give at least two options').max(5, 'Keep it to five options'),
    answer: text,
  })
  .superRefine((value, ctx) => {
    if (new Set(value.options).size !== value.options.length) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Options must be different' })
    }
    if (!value.options.includes(value.answer)) {
      ctx.addIssue({
        code: 'custom',
        path: ['answer'],
        message: 'The answer must match one of the options',
      })
    }
  })

const trueFalseSchema = z.object({
  ...baseExercise,
  type: z.literal('true_false'),
  answer: z.boolean(),
})

const fillInBlankSchema = z.object({
  ...baseExercise,
  type: z.literal('fill_in_blank'),
  answers: z.array(text).min(1, 'Give at least one accepted answer'),
})

const matchPairsSchema = z
  .object({
    ...baseExercise,
    type: z.literal('match_pairs'),
    pairs: z
      .array(z.object({ left: text, right: text }))
      .min(2, 'Give at least two pairs')
      .max(5, 'Keep it to five pairs'),
  })
  .superRefine((value, ctx) => {
    const lefts = value.pairs.map((pair) => pair.left)
    const rights = value.pairs.map((pair) => pair.right)
    if (new Set(lefts).size !== lefts.length) {
      ctx.addIssue({ code: 'custom', path: ['pairs'], message: 'Left-hand items must be different' })
    }
    if (new Set(rights).size !== rights.length) {
      ctx.addIssue({ code: 'custom', path: ['pairs'], message: 'Right-hand items must be different' })
    }
  })

const putInOrderSchema = z
  .object({
    ...baseExercise,
    type: z.literal('put_in_order'),
    items: z
      .array(z.object({ id: slug, text }))
      .min(3, 'Give at least three steps')
      .max(6, 'Keep it to six steps'),
  })
  .superRefine((value, ctx) => {
    const ids = value.items.map((item) => item.id)
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['items'], message: 'Step ids must be different' })
    }
  })

export const exerciseSchema = z.discriminatedUnion('type', [
  multipleChoiceSchema,
  trueFalseSchema,
  fillInBlankSchema,
  matchPairsSchema,
  putInOrderSchema,
])

export type Exercise = z.infer<typeof exerciseSchema>
export type MultipleChoiceExercise = z.infer<typeof multipleChoiceSchema>
export type TrueFalseExercise = z.infer<typeof trueFalseSchema>
export type FillInBlankExercise = z.infer<typeof fillInBlankSchema>
export type MatchPairsExercise = z.infer<typeof matchPairsSchema>
export type PutInOrderExercise = z.infer<typeof putInOrderSchema>

export const sectionSchema = z.object({
  id: slug,
  heading: text,
  text: text,
  /** Optional illustration. `alt` is required so every image is described. */
  image: z.object({ src: text, alt: text }).optional(),
  /** Optional recorded narration. When empty the app reads the text aloud instead. */
  audioUrl: z.string().trim().min(1).optional(),
})

export type LessonSection = z.infer<typeof sectionSchema>

export const lessonSchema = z
  .object({
    id: slug,
    classId: z.enum(CLASS_IDS),
    area: z.enum(AREAS),
    subjectId: slug,
    unit: z.object({ id: slug, title: text }),
    /** Position of the lesson inside its subject path. */
    order: z.number().int().min(1),
    title: text,
    objective: text,
    /** Official curriculum code. Leave empty rather than inventing one. */
    curriculumRef: z.string().trim(),
    status: z.enum(LESSON_STATUSES),
    estimatedMinutes: z.number().int().min(2).max(30),
    sections: z.array(sectionSchema).min(1, 'Add at least one section'),
    exercises: z.array(exerciseSchema).min(1, 'Add at least one exercise'),
  })
  .superRefine((lesson, ctx) => {
    const sectionIds = lesson.sections.map((section) => section.id)
    if (new Set(sectionIds).size !== sectionIds.length) {
      ctx.addIssue({ code: 'custom', path: ['sections'], message: 'Section ids must be unique' })
    }
    const exerciseIds = lesson.exercises.map((exercise) => exercise.id)
    if (new Set(exerciseIds).size !== exerciseIds.length) {
      ctx.addIssue({ code: 'custom', path: ['exercises'], message: 'Exercise ids must be unique' })
    }
    lesson.exercises.forEach((exercise, index) => {
      if (!sectionIds.includes(exercise.sectionId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['exercises', index, 'sectionId'],
          message: `No section with id "${exercise.sectionId}" in this lesson`,
        })
      }
    })
    lesson.sections.forEach((section, index) => {
      const hasPractice = lesson.exercises.some((exercise) => exercise.sectionId === section.id)
      if (!hasPractice) {
        ctx.addIssue({
          code: 'custom',
          path: ['sections', index, 'id'],
          message: `Section "${section.id}" has no exercises — learners would see an empty practice pane`,
        })
      }
    })
  })

export type Lesson = z.infer<typeof lessonSchema>

export type ContentIssue = { path: string; message: string }

export function issuesFromError(error: z.ZodError): ContentIssue[] {
  return error.issues.map((issue) => ({
    path: issue.path.length ? issue.path.join('.') : '(root)',
    message: issue.message,
  }))
}

export function validateLesson(value: unknown):
  | { ok: true; lesson: Lesson }
  | { ok: false; issues: ContentIssue[] } {
  const result = lessonSchema.safeParse(value)
  if (result.success) return { ok: true, lesson: result.data }
  return { ok: false, issues: issuesFromError(result.error) }
}

export type LessonManifestEntry = {
  id: string
  file: string
  classId: ClassId
  area: Area
  subjectId: string
  unitId: string
  unitTitle: string
  order: number
  title: string
  objective: string
  status: LessonStatus
  estimatedMinutes: number
  sectionCount: number
  exerciseCount: number
}
