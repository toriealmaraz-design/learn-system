/**
 * Authenticated family cloud sync (optional).
 * Local IndexedDB remains the source of truth and works offline; the parent account
 * can push a full family backup to Neon or restore one on another device.
 */
import { exportBackup, importBackup, validateBackup, type BackupFile } from '../storage/backup'

export interface CloudSnapshot {
  payload: BackupFile
  profileCount: number
  exportedAt: string
  updatedAt: string
}

type CloudResponse =
  | { ok: true; snapshot: CloudSnapshot | null }
  | { ok: true; profileCount: number; savedAt: string }
  | { ok: true }
  | { ok: false; error: string }

async function request(path: string, init: RequestInit = {}): Promise<CloudResponse> {
  const res = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: {
      ...(init.body ? { 'content-type': 'application/json' } : {}),
      ...init.headers,
    },
  })
  return (await res.json().catch(() => ({ ok: false, error: `Request failed (${res.status})` }))) as CloudResponse
}

export async function pushFamilyToCloud(): Promise<{ ok: boolean; message: string }> {
  const backup = await exportBackup()
  const result = await request('/api/sync', {
    method: 'POST',
    body: JSON.stringify(backup),
  })
  if (!result.ok) return { ok: false, message: result.error }
  return {
    ok: true,
    message: `Saved ${backup.data.profiles.length} profile${backup.data.profiles.length === 1 ? '' : 's'} to cloud.`,
  }
}

export async function fetchFamilyFromCloud(): Promise<
  | { ok: true; snapshot: CloudSnapshot }
  | { ok: false; message: string }
> {
  const result = await request('/api/sync', { method: 'GET' })
  if (!result.ok) return { ok: false, message: result.error }
  if (!('snapshot' in result) || !result.snapshot) {
    return { ok: false, message: 'No cloud backup found for this account yet.' }
  }
  const checked = validateBackup(result.snapshot.payload)
  if (!checked.ok) {
    return { ok: false, message: `Cloud backup is invalid: ${checked.errors[0] ?? 'unknown error'}` }
  }
  return { ok: true, snapshot: { ...result.snapshot, payload: checked.backup } }
}

/** Replaces this device's local data with the validated cloud snapshot. */
export async function pullFamilyFromCloud(): Promise<{ ok: boolean; message: string }> {
  const fetched = await fetchFamilyFromCloud()
  if (!fetched.ok) return fetched
  await importBackup(fetched.snapshot.payload)
  return { ok: true, message: 'Cloud backup restored on this device.' }
}

export async function deleteCloudBackup(): Promise<{ ok: boolean; message: string }> {
  const result = await request('/api/sync', { method: 'DELETE' })
  if (!result.ok) return { ok: false, message: result.error }
  return { ok: true, message: 'Cloud backup deleted. Local data on this device is unchanged.' }
}
