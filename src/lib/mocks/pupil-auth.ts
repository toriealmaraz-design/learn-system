/** MOCK pupil sign-in. Development only. Production never returns fake success. */
const MOCK_ENABLED = import.meta.env.DEV

function delay(ms = 300) { return new Promise((r) => setTimeout(r, ms)) }

export async function pupilSignIn(_username: string, _password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!MOCK_ENABLED) return { ok: false, error: 'Sign in is not available right now. Please ask your teacher.' }
  await delay()
  return { ok: false, error: 'MOCK: no pupil account found. Ask your teacher to approve your request.' }
}
