import { hitThrottle } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { verifyPassword } from '../../server/password'
import { checkOrigin, error, getClientIpKey, json } from '../../server/http'
import { createPupilSession } from '../../server/pupil-session'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return databaseMissing()

  const body = await request.json()
  const { username, password } = body

  if (!username || !password) {
    return error('Enter your username and password', 400)
  }

  if (!(await hitThrottle(sql, `pupil-signin:${getClientIpKey(request)}`, 10, 15))) {
    return error('Too many sign-in attempts. Wait a few minutes and try again.', 429)
  }

  const rows = await sql`
    select id, username, full_name, password_hash, status, class_id, level, onboarding_subjects, goal
    from pupil_accounts
    where username = ${username}
    limit 1
  `
  const pupil = rows[0] as {
    id: string
    username: string
    full_name: string
    password_hash: string
    status: string
    class_id: string | null
    level: string | null
    onboarding_subjects: string | null
    goal: string | null
  } | undefined
  if (!pupil) return error('Account not found. Check your username or create an account.', 401)

  if (pupil.status !== 'approved' && pupil.status !== 'active') {
    return error('Your account is waiting for admin approval. Please check back soon.', 401)
  }

  const valid = await verifyPassword(password, pupil.password_hash)
  if (!valid) return error('Password is not correct. Try again.', 401)

  await sql`update pupil_accounts set last_login_at = now() where id = ${pupil.id}`
  const session = await createPupilSession(sql, pupil.id, request)

  return json(
    {
      ok: true,
      pupil: {
        id: pupil.id,
        username: pupil.username,
        fullName: pupil.full_name,
        status: pupil.status,
        classId: pupil.class_id,
        level: pupil.level ?? 'B4',
        subjects: pupil.onboarding_subjects ? pupil.onboarding_subjects.split(',').filter(Boolean) : [],
        goal: pupil.goal ?? '',
      },
    },
    200,
    { 'set-cookie': session.cookie },
  )
}
