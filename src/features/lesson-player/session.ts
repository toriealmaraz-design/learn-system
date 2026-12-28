import type { Exercise, Lesson } from '../../content/schema'

export interface LessonStep {
  exercise: Exercise
  sectionId: string
  sectionIndex: number
  /** Index of this exercise inside its section. */
  exerciseIndex: number
}

/** Flattens a lesson into the ordered list of exercises the learner moves through. */
export function buildSteps(lesson: Lesson): LessonStep[] {
  const steps: LessonStep[] = []
  lesson.sections.forEach((section, sectionIndex) => {
    const exercises = lesson.exercises.filter((exercise) => exercise.sectionId === section.id)
    exercises.forEach((exercise, exerciseIndex) => {
      steps.push({ exercise, sectionId: section.id, sectionIndex, exerciseIndex })
    })
  })
  return steps
}

export function sectionStartStep(steps: LessonStep[], sectionIndex: number): number {
  const found = steps.findIndex((step) => step.sectionIndex === sectionIndex)
  return found >= 0 ? found : 0
}

export function stepIndexFor(
  steps: LessonStep[],
  sectionIndex: number,
  exerciseIndex: number,
): number {
  const start = sectionStartStep(steps, sectionIndex)
  const inSection = steps.filter((step) => step.sectionIndex === sectionIndex).length
  if (inSection === 0) return start
  return start + Math.min(Math.max(exerciseIndex, 0), inSection - 1)
}

/** First step at or after `from` that has no recorded outcome yet, or -1. */
export function firstUnansweredStep(
  steps: LessonStep[],
  outcomes: Record<string, unknown>,
  from = 0,
): number {
  for (let index = from; index < steps.length; index += 1) {
    if (!outcomes[steps[index].exercise.id]) return index
  }
  return -1
}

/** Where to continue: the saved place, moved forward to the next unanswered question. */
export function resumeStepIndex(
  steps: LessonStep[],
  outcomes: Record<string, unknown>,
  savedSectionIndex: number,
  savedExerciseIndex: number,
): number {
  if (steps.length === 0) return 0
  const position = stepIndexFor(steps, savedSectionIndex, savedExerciseIndex)
  const forward = firstUnansweredStep(steps, outcomes, position)
  if (forward >= 0) return forward
  const wrapped = firstUnansweredStep(steps, outcomes, 0)
  return wrapped >= 0 ? wrapped : steps.length - 1
}

/** The first unanswered question in a section, or the section's first question. */
export function stepForSection(steps: LessonStep[], sectionIndex: number, outcomes: Record<string, unknown>): number {
  const start = sectionStartStep(steps, sectionIndex)
  const stop = start + steps.filter((step) => step.sectionIndex === sectionIndex).length
  for (let index = start; index < stop; index += 1) {
    if (!outcomes[steps[index].exercise.id]) return index
  }
  return start
}
