/** Parent account client. Session lives in an HttpOnly cookie set by the server. */

export interface ParentAccount {
  role?: 'admin' | 'guardian'
  id: string
  email: string
  createdAt: string
}

export interface CloudProfile {
  id: string
  nickname: string
  avatar_id: string
  class_id: string
  created_at: string
}

export interface CloudSnapshotInfo {
  profileCount: number
  exportedAt: string
  updatedAt: string
}

export interface AuthState {
  parent: ParentAccount | null
  childProfiles?: CloudProfile[]
  snapshot?: CloudSnapshotInfo | null
  assignmentCount?: number
}

export type AuthResult<T = Record<string, unknown>> =
  | ({ ok: true } & T)
  | { ok: false; error: string; configured?: boolean }

async function call<T>(path: string, init: RequestInit = {}): Promise<AuthResult<T>> {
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
      configured: response.status !== 503,
    }
  }
  return { ok: true, ...(data as T) }
}

export function getAuthState(): Promise<AuthResult<AuthState>> {
  return call<AuthState>('/api/auth/me')
}

export function signUp(email: string, password: string): Promise<AuthResult<{ parent: ParentAccount; recoveryCodes: string[] }>> {
  return call<{ parent: ParentAccount; recoveryCodes: string[] }>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, consent: true }),
  })
}

export function signIn(email: string, password: string): Promise<AuthResult<{ parent: ParentAccount }>> {
  return call<{ parent: ParentAccount }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function signOut(): Promise<AuthResult> {
  return call('/api/auth/logout', { method: 'POST' })
}

export function recoverPassword(
  email: string,
  code: string,
  newPassword: string,
): Promise<AuthResult<{ message: string }>> {
  return call<{ message: string }>('/api/auth/recover', {
    method: 'POST',
    body: JSON.stringify({ email, code, newPassword }),
  })
}

export function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<AuthResult<{ message: string; signedOut: boolean }>> {
  return call<{ message: string; signedOut: boolean }>('/api/account/password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export function deleteAccount(password: string): Promise<AuthResult> {
  return call('/api/account/delete', {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  })
}
