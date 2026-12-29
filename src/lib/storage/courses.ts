import { db, type CourseRecord } from '../db'

export type { CourseRecord }

export async function listCourses(profileId: string): Promise<CourseRecord[]> {
  return db.courses.where('profileId').equals(profileId).reverse().sortBy('updatedAt')
}

export async function getCourse(id: string): Promise<CourseRecord | undefined> {
  return db.courses.get(id)
}

export async function saveCourse(profileId: string, title: string, text: string): Promise<CourseRecord> {
  const now = new Date().toISOString()
  const record: CourseRecord = {
    id: `course-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    profileId,
    title: title.trim().slice(0, 120) || 'Untitled course',
    text: text.trim(),
    wordCount: text.trim().split(/\s+/).filter(Boolean).length,
    createdAt: now,
    updatedAt: now,
  }
  await db.courses.put(record)
  return record
}

export async function deleteCourse(id: string): Promise<void> {
  await db.courses.delete(id)
}