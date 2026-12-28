import type { Lesson, LessonManifestEntry } from './schema.ts'

/** Builds the short catalogue entry used for lesson paths and the generated manifest. */
export function manifestEntryFromLesson(lesson: Lesson, file: string): LessonManifestEntry {
  return {
    id: lesson.id,
    file,
    classId: lesson.classId,
    area: lesson.area,
    subjectId: lesson.subjectId,
    unitId: lesson.unit.id,
    unitTitle: lesson.unit.title,
    order: lesson.order,
    title: lesson.title,
    objective: lesson.objective,
    status: lesson.status,
    estimatedMinutes: lesson.estimatedMinutes,
    sectionCount: lesson.sections.length,
    exerciseCount: lesson.exercises.length,
  }
}
