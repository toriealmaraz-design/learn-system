/** MOCK pupil auth/join services. Development only. Production never returns fake success. */
export type JoinStep = 'code' | 'details' | 'review' | 'waiting'

export interface JoinPayload {
  classCode: string
  fullName: string
  username: string
  password: string
}

const MOCK_ENABLED = import.meta.env.DEV

function delay(ms = 300) { return new Promise((r) => setTimeout(r, ms)) }

export async function verifyClassCode(code: string): Promise<{ ok: true; className: string } | { ok: false; error: string }> {
  if (!MOCK_ENABLED) return { ok: false, error: 'Joining a class is not available right now. Please ask your teacher.' }
  await delay()
  const normalized = code.trim().toUpperCase()
  if (normalized === 'B4-2026' || normalized === 'B7-2026') {
    return { ok: true, className: normalized.startsWith('B4') ? 'Basic 4' : 'Basic 7' }
  }
  return { ok: false, error: 'We could not find that class code. Check the code and try again.' }
}

export async function submitJoinRequest(_payload: JoinPayload): Promise<{ ok: true; requestId: string } | { ok: false; error: string }> {
  if (!MOCK_ENABLED) return { ok: false, error: 'Joining a class is not available right now. Please ask your teacher.' }
  await delay()
  return { ok: true, requestId: `mock-${Date.now()}` }
}

export async function pupilSignIn(_username: string, _password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!MOCK_ENABLED) return { ok: false, error: 'Sign in is not available right now. Please ask your teacher.' }
  await delay()
  return { ok: false, error: 'MOCK: no pupil account found. Ask your teacher to approve your request.' }
}
