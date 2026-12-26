/** Pupil sign-in - production only. No mock accounts allowed. */
export async function pupilSignIn(_username: string, _password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  return { ok: false, error: 'Sign in is not available right now. Please ask your teacher.' }
}
