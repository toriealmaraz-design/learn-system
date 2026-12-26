/** Pupil join requests and admin approvals. Admin calls rely on the parent session cookie. */

export interface SchoolClass {
  id: string
  name: string
  level: string
  joinCode: string
  pendingCount: number
  approvedCount: number
  createdAt: string
}

export interface PendingPupil {
  id: string
  fullName: string
  username: string
  classId: string
  className: string
  classLevel: string
  guardianConsented: boolean
  createdAt: string
}

export interface ApprovedPupil {
  id: string
  fullName: string
  username: string
  classId: string
  className: string
  classLevel: string
  approvedAt: string | null
  lastLoginAt: string | null
}

export type PupilResult<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; error: string }

async function call<T>(path: string, init: RequestInit = {}): Promise<PupilResult<T>> {
  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      credentials: 'same-origin',
      headers: {
        ...(init.body ? { 'content-type': 'application/json' } : {}),
        ...init.headers,
      },
    })
  } catch {
    return { ok: false, error: 'Could not reach the server. Check your connection.' }
  }
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>
  if (!response.ok || data.ok === false) {
    return {
      ok: false,
      error: typeof data.error === 'string' ? data.error : `Request failed (${response.status})`,
    }
  }
  return { ok: true, ...(data as T) }
}

export function lookupClassCode(code: string): Promise<PupilResult<{ className: string; level: string }>> {
  return call(`/api/pupil/lookup?code=${encodeURIComponent(code)}`)
}

export function submitJoinRequest(input: {
  classCode: string
  fullName: string
  username: string
  password: string
  guardianConsent: true
}): Promise<PupilResult<{ requestId: string }>> {
  return call('/api/pupil/join', { method: 'POST', body: JSON.stringify(input) })
}

export function getAdminClasses(): Promise<PupilResult<{ classes: SchoolClass[] }>> {
  return call('/api/admin/classes')
}

export function createSchoolClass(
  name: string,
  level: string,
): Promise<PupilResult<{ id: string; joinCode: string; classes: SchoolClass[] }>> {
  return call('/api/admin/classes', { method: 'POST', body: JSON.stringify({ name, level }) })
}

export function getAdminPupils(): Promise<PupilResult<{ pending: PendingPupil[]; approved: ApprovedPupil[] }>> {
  return call('/api/admin/pupils')
}

export function decidePupil(id: string, action: 'approve' | 'decline'): Promise<PupilResult> {
  return call('/api/admin/pupils', { method: 'POST', body: JSON.stringify({ id, action }) })
}
