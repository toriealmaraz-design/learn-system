import { z } from 'zod'
import { CLASS_IDS } from '../../content/classes'
import { lessonSchema } from '../../content/schema'
import {
  db,
  type AssignmentRecord,
  type AttemptRecord,
  type BadgeRecord,
  type CodingProgress,
  type CourseRecord,
  type CustomLesson,
  type DataLabProgress,
  type DayActivity,
  type LessonProgress,
  type MaterialRecord,
  type Profile,
  type ReviewCard,
  type SettingRecord,
  type StatusOverride,
  type SurveyRecord,
  type TypingProgress,
} from '../db'

export const BACKUP_VERSION = 1

export interface BackupFile {
  app: 'study-portal'
  version: typeof BACKUP_VERSION
  exportedAt: string
  data: {
    profiles: Profile[]
    progress: LessonProgress[]
    attempts: AttemptRecord[]
    review: ReviewCard[]
    activity: DayActivity[]
    badges: BadgeRecord[]
    typing: TypingProgress[]
    coding: CodingProgress[]
    datalab: DataLabProgress[]
    surveys: SurveyRecord[]
    settings: SettingRecord[]
    customLessons: CustomLesson[]
    statusOverrides: StatusOverride[]
    materials: MaterialRecord[]
    assignments?: AssignmentRecord[]
    courses?: CourseRecord[]
  }
}

const rowWithId = z.looseObject({ id: z.string().min(1) })

const backupSchema = z.object({
  app: z.literal('study-portal'),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string(),
  data: z.object({
    profiles: z.array(
      z.object({
        id: z.string().min(1),
        nickname: z.string().min(1),
        avatarId: z.string().min(1),
        classId: z.enum(CLASS_IDS),
        createdAt: z.string(),
      }),
    ),
    progress: z.array(rowWithId),
    attempts: z.array(rowWithId),
    review: z.array(rowWithId),
    activity: z.array(rowWithId),
    badges: z.array(rowWithId),
    typing: z.array(rowWithId),
    coding: z.array(rowWithId),
    datalab: z.array(rowWithId),
    surveys: z.array(rowWithId),
    settings: z.array(z.looseObject({ key: z.string().min(1), value: z.unknown() })),
    customLessons: z.array(z.looseObject({ id: z.string().min(1), lesson: z.unknown() })),
    statusOverrides: z.array(z.object({ id: z.string().min(1), status: z.enum(['draft', 'checked']) })),
    // Added later: older backups do not have it and must still restore.
    materials: z
      .array(
        z.looseObject({
          id: z.string().min(1),
          title: z.string(),
          fileName: z.string(),
          format: z.enum(['text', 'markdown', 'html', 'pdf', 'pasted']),
          text: z.string(),
          wordCount: z.number(),
          createdAt: z.string(),
          updatedAt: z.string(),
        }),
      )
      .optional(),
    // Added later: older backups do not have it and must still restore.
    courses: z
      .array(
        z.looseObject({
          id: z.string().min(1),
          profileId: z.string().min(1),
          title: z.string(),
          text: z.string(),
          wordCount: z.number().optional(),
          createdAt: z.string(),
          updatedAt: z.string(),
        }),
      )
      .optional(),
    // Added later: older backups do not have it and must still restore.
    assignments: z
      .array(
        z.looseObject({
          id: z.string().min(1),
          childProfileId: z.string().min(1),
          lessonId: z.string().min(1),
          dueDate: z.string().nullable().optional(),
          note: z.string().optional(),
          completed: z.boolean().optional(),
          createdAt: z.string(),
          updatedAt: z.string(),
        }),
      )
      .optional(),
  }),
})

export type BackupCheck = { ok: true; backup: BackupFile } | { ok: false; errors: string[] }

/** Validates an uploaded backup file before anything is written. */
export function validateBackup(value: unknown): BackupCheck {
  const parsed = backupSchema.safeParse(value)
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`),
    }
  }

  const errors: string[] = []
  parsed.data.data.customLessons.forEach((record, index) => {
    const lesson = lessonSchema.safeParse(record.lesson)
    if (!lesson.success) {
      errors.push(`customLessons.${index}: ${lesson.error.issues[0]?.message ?? 'invalid lesson'}`)
    }
  })
  if (errors.length > 0) return { ok: false, errors }
  const backup = parsed.data as unknown as BackupFile
  backup.data.materials ??= []
  backup.data.assignments ??= []
  backup.data.courses ??= []
  return { ok: true, backup }
}

export function parseBackupText(text: string): BackupCheck {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return { ok: false, errors: ['The file is not valid JSON.'] }
  }
  return validateBackup(value)
}

export async function exportBackup(): Promise<BackupFile> {
  const [
    profiles,
    progress,
    attempts,
    review,
    activity,
    badges,
    typing,
    coding,
    datalab,
    surveys,
    settings,
    customLessons,
    statusOverrides,
    materials,
    assignments,
    courses,
  ] = await Promise.all([
    db.profiles.toArray(),
    db.progress.toArray(),
    db.attempts.toArray(),
    db.review.toArray(),
    db.activity.toArray(),
    db.badges.toArray(),
    db.typing.toArray(),
    db.coding.toArray(),
    db.datalab.toArray(),
    db.surveys.toArray(),
    db.settings.toArray(),
    db.customLessons.toArray(),
    db.statusOverrides.toArray(),
    db.materials.toArray(),
    db.assignments.toArray(),
    db.courses.toArray(),
  ])

  return {
    app: 'study-portal',
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      profiles,
      progress,
      attempts,
      review,
      activity,
      badges,
      typing,
      coding,
      datalab,
      surveys,
      settings,
      customLessons,
      statusOverrides,
      materials,
      assignments,
      courses,
    },
  }
}

/** Replaces everything on this device with the contents of the backup, in one transaction. */
export async function importBackup(backup: BackupFile): Promise<void> {
  const data = backup.data

  await db.transaction(
    'rw',
    [
      db.profiles,
      db.progress,
      db.attempts,
      db.review,
      db.activity,
      db.badges,
      db.typing,
      db.coding,
      db.datalab,
      db.surveys,
      db.settings,
      db.customLessons,
      db.statusOverrides,
      db.materials,
      db.assignments,
      db.courses,
    ],
    async () => {
      await db.profiles.clear()
      await db.progress.clear()
      await db.attempts.clear()
      await db.review.clear()
      await db.activity.clear()
      await db.badges.clear()
      await db.typing.clear()
      await db.coding.clear()
      await db.datalab.clear()
      await db.surveys.clear()
      await db.settings.clear()
      await db.customLessons.clear()
      await db.statusOverrides.clear()
      await db.materials.clear()
      await db.assignments.clear()
      await db.courses.clear()

      await db.profiles.bulkPut(data.profiles)
      await db.progress.bulkPut(data.progress)
      await db.attempts.bulkPut(data.attempts)
      await db.review.bulkPut(data.review)
      await db.activity.bulkPut(data.activity)
      await db.badges.bulkPut(data.badges)
      await db.typing.bulkPut(data.typing)
      await db.coding.bulkPut(data.coding)
      await db.datalab.bulkPut(data.datalab)
      await db.surveys.bulkPut(data.surveys)
      await db.settings.bulkPut(data.settings)
      await db.customLessons.bulkPut(data.customLessons)
      await db.statusOverrides.bulkPut(data.statusOverrides)
      await db.materials.bulkPut(data.materials ?? [])
      await db.assignments.bulkPut(data.assignments ?? [])
      await db.courses.bulkPut(data.courses ?? [])
    },
  )
}

export function backupFileName(date: string): string {
  return `study-portal-backup-${date}.json`
}

/** Browser-only helper that saves the backup as a downloaded JSON file. */
export function downloadBackup(backup: BackupFile): void {
  if (typeof document === 'undefined') return
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = backupFileName(backup.exportedAt.slice(0, 10))
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
