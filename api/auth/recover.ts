import { audit } from '../../server/audit'
import { hitThrottle } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { getPasswordPepper } from '../../server/env'
import { checkOrigin, error, getClientIpKey, json, readJson } from '../../server/http'
import { hashPassword, sha256Hex } from '../../server/password'
import { recoverSchema } from '../../server/validation'

export const config = { runtime: 'edge' }

/** Password reset using one of the eight one-time recovery codes created at sign-up. */
export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return databaseMissing()

  const body = await readJson(request)
  const parsed = recoverSchema.safeParse(body)
  if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Invalid details')

  if (!(await hitThrottle(sql, `recover:${getClientIpKey(request)}`, 12, 15))) {
    return error('Too many recovery attempts. Wait a few minutes.', 429)
  }

  const { email, code, newPassword } = parsed.data
  const parents = await sql`select id from parent_accounts where email = ${email} limit 1`
  const parent = parents[0] as { id: string } | undefined
  if (!parent) return error('Email or recovery code is not right.', 401)

  const codeHash = await sha256Hex(`${code}:${getPasswordPepper()}`)
  const codes = await sql`
    select id from recovery_codes
    where parent_id = ${parent.id} and code_hash = ${codeHash} and used_at is null
    limit 1
  `
  const match = codes[0] as { id: string } | undefined
  if (!match) return error('Email or recovery code is not right.', 401)

  const newHash = await hashPassword(newPassword)
  await sql.transaction([
    sql`update recovery_codes set used_at = now() where id = ${match.id}`,
    sql`update parent_accounts set password_hash = ${newHash}, failed_logins = 0, locked_until = null, updated_at = now() where id = ${parent.id}`,
    sql`delete from parent_sessions where parent_id = ${parent.id}`,
  ])
  await audit(sql, parent.id, 'auth.password_recovered')
  return json({ ok: true, message: 'Password updated. Please sign in again.' })
}
