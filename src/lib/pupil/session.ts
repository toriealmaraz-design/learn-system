/** Client-side pupil session state, backed by an HttpOnly cookie + localStorage. */
import type { ClassId } from '../../content/classes'

const PUPIL_SESSION_KEY = 'study-portal:pupil-session'

export interface LocalPupilSession {
  id: string
  username: string
  fullName: string
  level: ClassId | string
  subjects: string[]
  goal: string
}

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function getLocalPupilSession(): LocalPupilSession | null {
  return read<LocalPupilSession>(PUPIL_SESSION_KEY)
}

export function saveLocalPupilSession(pupil: LocalPupilSession) {
  try {
    window.localStorage.setItem(PUPIL_SESSION_KEY, JSON.stringify(pupil))
  } catch {
    // Storage may be unavailable; the session cookie still works online.
  }
}

export function clearLocalPupilSession() {
  try {
    window.localStorage.removeItem(PUPIL_SESSION_KEY)
  } catch {
    // ignore
  }
}

/** Returns null on network/DB errors (offline mode keeps local access working). */
export async function getPupilMe(): Promise<{ ok: true; pupil: LocalPupilSession & { status: string } } | null> {
  try {
    const res = await fetch('/api/pupil/me', { credentials: 'same-origin' })
    if (!res.ok) return null
    const data = (await res.json()) as { ok?: boolean; pupil?: LocalPupilSession & { status: string } }
    return data.ok && data.pupil ? { ok: true, pupil: data.pupil } : null
  } catch {
    return null
  }
}

export async function signOutPupil(): Promise<void> {
  try {
    await fetch('/api/pupil/signout', { method: 'POST', credentials: 'same-origin' })
  } catch {
    // offline: still clear local session
  }
  clearLocalPupilSession()
}
