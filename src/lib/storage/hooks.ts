import { useCallback, useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadLesson, mergeCatalog } from '../../content/catalog'
import type { Lesson } from '../../content/schema'
import { db, type LessonProgress, type MaterialRecord } from '../db'
import { APP_SETTINGS_KEY, mergeAppSettings, mergeProfileSettings, profileSettingsKey } from './settings'

export function useProfiles() {
  return useLiveQuery(() => db.profiles.orderBy('createdAt').toArray(), [])
}

export function useLessonProgressList(profileId: string | null): LessonProgress[] {
  const result = useLiveQuery(
    async () => (profileId ? db.progress.where('profileId').equals(profileId).toArray() : []),
    [profileId],
  )
  return result ?? []
}

export function useProgressMap(profileId: string | null): Record<string, LessonProgress | undefined> {
  const list = useLessonProgressList(profileId)
  return useMemo(() => {
    const map: Record<string, LessonProgress | undefined> = {}
    for (const item of list) map[item.lessonId] = item
    return map
  }, [list])
}

export function useActivity(profileId: string | null) {
  return (
    useLiveQuery(
      async () => (profileId ? db.activity.where('profileId').equals(profileId).toArray() : []),
      [profileId],
    ) ?? []
  )
}

export function useReviewCards(profileId: string | null) {
  return (
    useLiveQuery(
      async () => (profileId ? db.review.where('profileId').equals(profileId).toArray() : []),
      [profileId],
    ) ?? []
  )
}

export function useBadgeRecords(profileId: string | null) {
  return (
    useLiveQuery(
      async () => (profileId ? db.badges.where('profileId').equals(profileId).toArray() : []),
      [profileId],
    ) ?? []
  )
}

export function useTypingProgress(profileId: string | null) {
  return (
    useLiveQuery(
      async () => (profileId ? db.typing.where('profileId').equals(profileId).toArray() : []),
      [profileId],
    ) ?? []
  )
}

export function useCodingProgress(profileId: string | null) {
  return (
    useLiveQuery(
      async () => (profileId ? db.coding.where('profileId').equals(profileId).toArray() : []),
      [profileId],
    ) ?? []
  )
}

export function useDataLabProgress(profileId: string | null) {
  return (
    useLiveQuery(
      async () => (profileId ? db.datalab.where('profileId').equals(profileId).toArray() : []),
      [profileId],
    ) ?? []
  )
}

export function useSurveys(profileId: string | null) {
  return (
    useLiveQuery(
      async () => (profileId ? db.surveys.where('profileId').equals(profileId).toArray() : []),
      [profileId],
    ) ?? []
  )
}

export function useAppSettings() {
  const record = useLiveQuery(() => db.settings.get(APP_SETTINGS_KEY), [])
  return useMemo(() => mergeAppSettings(record?.value), [record?.value])
}

export function useProfileSettings(profileId: string | null) {
  const record = useLiveQuery(
    async () => (profileId ? db.settings.get(profileSettingsKey(profileId)) : undefined),
    [profileId],
  )
  return useMemo(() => mergeProfileSettings(record?.value), [record?.value])
}

/** Uploaded material kept on this device, newest first. */
export function useMaterials(): MaterialRecord[] {
  return (
    useLiveQuery(async () => db.materials.orderBy('updatedAt').reverse().toArray(), []) ?? []
  )
}

/** Built-in lessons merged with parent-added lessons and status changes. */
export function useCatalog() {
  const data = useLiveQuery(async () => {
    const [custom, overrides] = await Promise.all([
      db.customLessons.toArray(),
      db.statusOverrides.toArray(),
    ])
    return { custom, overrides }
  }, [])

  const custom = data?.custom
  const overrides = data?.overrides

  const entries = useMemo(
    () => mergeCatalog(custom ?? [], overrides ?? []),
    [custom, overrides],
  )
  const publishedEntries = useMemo(
    () => entries.filter((entry) => entry.status !== 'draft'),
    [entries],
  )

  // Screens load a lesson as soon as they open, which can be before the live query above has
  // returned. In that case read the saved lessons straight from the database so a lesson added
  // on this device is never reported as missing on the first load.
  const loadLessonById = useCallback(
    async (id: string): Promise<Lesson | null> => {
      if (custom && overrides) return loadLesson(id, custom, overrides)
      const [savedLessons, savedOverrides] = await Promise.all([
        db.customLessons.toArray(),
        db.statusOverrides.toArray(),
      ])
      return loadLesson(id, savedLessons, savedOverrides)
    },
    [custom, overrides],
  )

  return { entries, publishedEntries, loadLessonById, ready: data !== undefined }
}
