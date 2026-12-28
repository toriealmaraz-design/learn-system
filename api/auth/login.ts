import { audit } from '../../server/audit'
import { createSession, hitThrottle, type ParentRow } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, error, getClientIpKey, json, readJson } from '../../server/http'
import { verifyPassword } from '../../server/password'
import { loginSchema } from '../../server/validation'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return databaseMissing()

  const body = await readJson(request)
  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) return error('Enter your email and password')

  if (!(await hitThrottle(sql, `login:${getClientIpKey(request)}`, 40, 15))) {
    return error('Too many sign-in attempts. Wait a few minutes and try again.', 429)
  }

  const rows = await sql`select * from parent_accounts where email = ${parsed.data.email} limit 1`
  const parent = rows[0] as unknown as ParentRow | undefined
  if (!parent) return error('Email or password is not right.', 401)

  if (parent.locked_until && new Date(parent.locked_until).getTime() > Date.now()) {
    return error('This account is temporarily locked after too many tries. Try again in 15 minutes.', 429)
  }

  const valid = await verifyPassword(parsed.data.password, parent.password_hash)
  if (!valid) {
    const failures = parent.failed_logins + 1
    const lock = failures >= 8 ? new Date(Date.now() + 15 * 60_000).toISOString() : null
    await sql`update parent_accounts set failed_logins = ${failures}, locked_until = ${lock}, updated_at = now() where id = ${parent.id}`
    await audit(sql, parent.id, 'auth.login_failed')
    return error('Email or password is not right.', 401)
  }

  await sql`update parent_accounts set failed_logins = 0, locked_until = null, last_login_at = now(), updated_at = now() where id = ${parent.id}`
  const session = await createSession(sql, parent.id, request)
  await audit(sql, parent.id, 'auth.login')
  return json(
    { ok: true, parent: { id: parent.id, email: parent.email, createdAt: parent.created_at, role: parent.role } },
    200,
    { 'set-cookie': session.cookie },
  )
}
