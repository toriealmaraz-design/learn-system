import { audit } from '../../server/audit'
import { getSessionParent } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, clearSessionCookie, error, json, readJson } from '../../server/http'
import { hashPassword, verifyPassword } from '../../server/password'
import { changePasswordSchema } from '../../server/validation'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return databaseMissing()

  const session = await getSessionParent(sql, request)
  if (!session) return error('Please sign in first.', 401)

  const body = await readJson(request)
  const parsed = changePasswordSchema.safeParse(body)
  if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Invalid details')

  const valid = await verifyPassword(parsed.data.currentPassword, session.parent.password_hash)
  if (!valid) return error('Current password is not right.', 401)

  const newHash = await hashPassword(parsed.data.newPassword)
  await sql.transaction([
    sql`update parent_accounts set password_hash = ${newHash}, updated_at = now() where id = ${session.parent.id}`,
    sql`delete from parent_sessions where parent_id = ${session.parent.id}`,
  ])
  await audit(sql, session.parent.id, 'account.password_changed')
  return json({ ok: true, signedOut: true, message: 'Password changed. Please sign in again.' }, 200, {
    'set-cookie': clearSessionCookie(request),
  })
}
