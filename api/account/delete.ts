import { audit } from '../../server/audit'
import { getSessionParent } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, clearSessionCookie, error, json, readJson } from '../../server/http'
import { verifyPassword } from '../../server/password'

export const config = { runtime: 'edge' }

/** Deletes the parent account and cascades to sessions, recovery codes, profiles and snapshots. */
export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'DELETE') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return databaseMissing()

  const session = await getSessionParent(sql, request)
  if (!session) return error('Please sign in first.', 401)

  const body = (await readJson(request)) as { password?: string } | null
  if (!body?.password || !(await verifyPassword(body.password, session.parent.password_hash))) {
    return error('Enter your password to delete this account.', 401)
  }

  await audit(sql, null, 'account.deleted')
  await sql`delete from parent_accounts where id = ${session.parent.id}`
  return json({ ok: true }, 200, { 'set-cookie': clearSessionCookie(request) })
}
