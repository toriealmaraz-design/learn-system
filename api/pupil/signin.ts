import { hitThrottle } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { verifyPassword } from '../../server/password'
import { checkOrigin, error, getClientIpKey, json } from '../../server/http'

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

  // Rate limit
  if (!(await hitThrottle(sql, `pupil-signin:${getClientIpKey(request)}`, 10, 15))) {
    return error('Too many sign-in attempts. Wait a few minutes and try again.', 429)
  }

  // Look up pupil account by username
  const rows = await sql`
    select id, username, password_hash, status, class_id
    from pupil_accounts
    where username = ${username}
    limit 1
  `
  const pupil = rows[0] as { id: string; username: string; password_hash: string; status: string; class_id: string } | undefined
  if (!pupil) return error('Account not found. Ask your teacher to check the username.', 401)

  if (pupil.status !== 'approved' && pupil.status !== 'active') {
    return error('Your account is not yet approved. Ask your teacher to approve your request.', 401)
  }

  // Verify password
  const valid = await verifyPassword(password, pupil.password_hash)
  if (!valid) {
    await sql`update pupil_accounts set failed_logins = failed_logins + 1 where id = ${pupil.id}`
    return error('Password is not correct. Try again.', 401)
  }

  // Record successful login
  await sql`update pupil_accounts set last_login_at = now() where id = ${pupil.id}`

  // Return success with pupil info
  return json({
    ok: true,
    pupil: {
      id: pupil.id,
      username: pupil.username,
      classId: pupil.class_id,
    },
  })
}
