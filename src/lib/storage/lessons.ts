import { lessonSchema, type Lesson, type LessonStatus } from '../../content/schema'
import { db, type CustomLesson, type StatusOverride } from '../db'

export async function listCustomLessons(): Promise<CustomLesson[]> {
  return db.customLessons.orderBy('updatedAt').reverse().toArray()
}

export async function listStatusOverrides(): Promise<StatusOverride[]> {
  return db.statusOverrides.toArray()
}

/** Saves a parent-written lesson. The lesson is validated again here before it is stored. */
export async function saveCustomLesson(lesson: Lesson): Promise<CustomLesson> {
  const parsed = lessonSchema.safeParse(lesson)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    throw new Error(`${first?.path.join('.') || 'lesson'}: ${first?.message ?? 'invalid lesson'}`)
  }
  const now = new Date().toISOString()
  const existing = await db.customLessons.get(parsed.data.id)
  const record: CustomLesson = {
    id: parsed.data.id,
    lesson: parsed.data,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
  await db.customLessons.put(record)
  return record
}

export async function deleteCustomLesson(id: string): Promise<void> {
  await db.transaction('rw', [db.customLessons, db.statusOverrides], async () => {
    await db.customLessons.delete(id)
    await db.statusOverrides.delete(id)
  })
}

/** Lets a parent publish or hide a built-in lesson that was authored as a draft. */
export async function setStatusOverride(id: string, status: LessonStatus): Promise<void> {
  await db.statusOverrides.put({ id, status })
}

export async function clearStatusOverride(id: string): Promise<void> {
  await db.statusOverrides.delete(id)
}
