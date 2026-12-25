import { db, type AssignmentRecord } from '../db'
import { newId } from '../shuffle'

export async function listAssignments(childProfileId?: string): Promise<AssignmentRecord[]> {
  const rows = childProfileId
    ? await db.assignments.where('childProfileId').equals(childProfileId).toArray()
    : await db.assignments.toArray()
  return rows.sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'))
}

export async function saveAssignment(input: {
  id?: string
  childProfileId: string
  lessonId: string
  dueDate: string | null
  note: string
}): Promise<AssignmentRecord> {
  const now = new Date().toISOString()
  const existing = input.id ? await db.assignments.get(input.id) : undefined
  const record: AssignmentRecord = {
    id: existing?.id ?? `asg-${newId()}`,
    childProfileId: input.childProfileId,
    lessonId: input.lessonId,
    dueDate: input.dueDate,
    note: input.note.trim().slice(0, 240),
    completed: existing?.completed ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
  await db.assignments.put(record)
  return record
}

export async function deleteAssignment(id: string): Promise<void> {
  await db.assignments.delete(id)
}

/** Pushes local assignments to the parent's cloud account (best effort, offline-safe). */
export async function pushAssignmentsToCloud(): Promise<boolean> {
  try {
    const rows = await db.assignments.toArray()
    const res = await fetch('/api/assignments', { method: 'GET', credentials: 'same-origin' })
    if (!res.ok) return false
    const remote = (await res.json()) as { assignments?: AssignmentRecord[] }
    const remoteIds = new Set((remote.assignments ?? []).map((a) => a.id))
    for (const row of rows) {
      const saveRes = await fetch('/api/assignments', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(row),
      })
      if (!saveRes.ok) return false
    }
    for (const kept of remote.assignments ?? []) {
      if (!rows.some((r) => r.id === kept.id) && remoteIds.has(kept.id)) {
        await fetch(`/api/assignments?id=${encodeURIComponent(kept.id)}`, {
          method: 'DELETE',
          credentials: 'same-origin',
        })
      }
    }
    return true
  } catch {
    return false
  }
}

/** Pulls cloud assignments and merges them into local storage. */
export async function pullAssignmentsFromCloud(): Promise<boolean> {
  try {
    const res = await fetch('/api/assignments', { method: 'GET', credentials: 'same-origin' })
    if (!res.ok) return false
    const data = (await res.json()) as { assignments?: AssignmentRecord[] }
    await db.assignments.bulkPut(data.assignments ?? [])
    return true
  } catch {
    return false
  }
}
