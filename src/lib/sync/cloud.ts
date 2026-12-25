/**
 * Optional Neon/cloud sync for multi-device continuity.
 * Local IndexedDB remains the source of truth (offline-first). Cloud sync is a manual backup/restore
 * that can be enabled by deploying the API with DATABASE_URL set (Neon).
 */
import { db, type Profile } from '../db'
import { exportBackup, validateBackup, type BackupFile } from '../storage/backup'

export type SyncStatus =
  | { state: 'idle' }
  | { state: 'syncing' }
  | { state: 'ok'; message: string; at: string }
  | { state: 'error'; message: string }

export async function pushProfileToCloud(profile: Profile): Promise<{ ok: boolean; message: string }> {
  const backup = await exportBackup()
  // Only send this profile's data to avoid mixing children.
  const data = filterBackupForProfile(backup, profile.id)
  const syncKey = (import.meta.env.VITE_SYNC_KEY as string | undefined) || ''
  const res = await fetch('/api/sync', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(syncKey ? { 'x-sync-key': syncKey } : {}) },
    body: JSON.stringify({
      profileId: profile.id,
      nickname: profile.nickname,
      classId: profile.classId,
      exportedAt: backup.exportedAt,
      data,
    }),
  })
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; savedAt?: string }
  if (!res.ok || !json.ok) return { ok: false, message: json.error || `Sync failed (${res.status})` }
  return { ok: true, message: `Saved to cloud at ${new Date(json.savedAt || Date.now()).toLocaleString()}` }
}

export async function pullProfileFromCloud(profileId: string): Promise<{ ok: boolean; message: string }> {
  const syncKey = (import.meta.env.VITE_SYNC_KEY as string | undefined) || ''
  const res = await fetch(`/api/sync?profileId=${encodeURIComponent(profileId)}`, {
    method: 'GET',
    headers: syncKey ? { 'x-sync-key': syncKey } : undefined,
  })
  const json = (await res.json().catch(() => ({}))) as {
    ok?: boolean
    error?: string
    snapshot?: { payload?: unknown; exportedAt?: string } | null
  }
  if (!res.ok || !json.ok) return { ok: false, message: json.error || `Could not load cloud backup (${res.status})` }
  if (!json.snapshot?.payload) return { ok: false, message: 'No cloud backup found for this profile yet.' }

  const candidate = {
    app: 'study-portal',
    version: 1,
    exportedAt: json.snapshot.exportedAt || new Date().toISOString(),
    data: json.snapshot.payload,
  }
  const checked = validateBackup(candidate)
  if (!checked.ok) return { ok: false, message: `Cloud backup is invalid: ${checked.errors[0] ?? 'unknown error'}` }
  await mergeProfileBackup(checked.backup, profileId)
  return { ok: true, message: 'Cloud backup restored to this device (other profiles kept).' }

/** Replaces only the restored profile's rows; other children on this device are untouched. */
async function mergeProfileBackup(backup: BackupFile, profileId: string): Promise<void> {
  const data = backup.data
  const settingsKeys = [`profile:${profileId}`]
  await db.transaction(
    'rw',
    [
      db.profiles, db.progress, db.attempts, db.review, db.activity, db.badges,
      db.typing, db.coding, db.datalab, db.surveys, db.settings,
      db.customLessons, db.statusOverrides, db.materials,
    ],
    async () => {
      await Promise.all([
        db.profiles.where('id').equals(profileId).delete(),
        db.progress.where('profileId').equals(profileId).delete(),
        db.attempts.where('profileId').equals(profileId).delete(),
        db.review.where('profileId').equals(profileId).delete(),
        db.activity.where('profileId').equals(profileId).delete(),
        db.badges.where('profileId').equals(profileId).delete(),
        db.typing.where('profileId').equals(profileId).delete(),
        db.coding.where('profileId').equals(profileId).delete(),
        db.datalab.where('profileId').equals(profileId).delete(),
        db.surveys.where('profileId').equals(profileId).delete(),
        db.settings.where('key').anyOf(settingsKeys).delete(),
      ])
      await Promise.all([
        db.profiles.bulkPut(data.profiles),
        db.progress.bulkPut(data.progress),
        db.attempts.bulkPut(data.attempts),
        db.review.bulkPut(data.review),
        db.activity.bulkPut(data.activity),
        db.badges.bulkPut(data.badges),
        db.typing.bulkPut(data.typing),
        db.coding.bulkPut(data.coding),
        db.datalab.bulkPut(data.datalab),
        db.surveys.bulkPut(data.surveys),
        db.settings.bulkPut(data.settings),
        db.customLessons.bulkPut(data.customLessons),
        db.statusOverrides.bulkPut(data.statusOverrides),
        db.materials.bulkPut(data.materials ?? []),
      ])
    },
  )
}
}

function filterBackupForProfile(backup: BackupFile, profileId: string): BackupFile['data'] {
  const d = backup.data
  return {
    profiles: d.profiles.filter((p) => p.id === profileId),
    progress: d.progress.filter((r) => r.profileId === profileId),
    attempts: d.attempts.filter((r) => r.profileId === profileId),
    review: d.review.filter((r) => r.profileId === profileId),
    activity: d.activity.filter((r) => r.profileId === profileId),
    badges: d.badges.filter((r) => r.profileId === profileId),
    typing: d.typing.filter((r) => r.profileId === profileId),
    coding: d.coding.filter((r) => r.profileId === profileId),
    datalab: d.datalab.filter((r) => r.profileId === profileId),
    surveys: d.surveys.filter((r) => r.profileId === profileId),
    settings: d.settings.filter((s) => s.key === 'app' || s.key === `profile:${profileId}`),
    // Shared content/materials are kept (useful on new device) but remain local-first.
    customLessons: d.customLessons,
    statusOverrides: d.statusOverrides,
    materials: d.materials,
  }
}

export async function cloudSyncAvailable(): Promise<boolean> {
  try {
    const res = await fetch('/api/sync?profileId=__ping__', { method: 'GET' })
    // 503 means endpoint exists but DB not configured; 400 means endpoint exists.
    return res.status === 200 || res.status === 400 || res.status === 503
  } catch {
    return false
  }
}
