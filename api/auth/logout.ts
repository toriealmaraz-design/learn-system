import { audit } from '../../server/audit'
import { getSessionParent } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, clearSessionCookie, error, json, readSessionToken } from '../../server/http'
import { sha256Hex } from '../../server/password'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return databaseMissing()

  const session = await getSessionParent(sql, request)
  const token = readSessionToken(request)
  if (token) {
    const hash = await sha256Hex(token)
    await sql`delete from parent_sessions where token_hash = ${hash}`
  }
  if (session) await audit(sql, session.parent.id, 'auth.logout')
  return json({ ok: true }, 200, { 'set-cookie': clearSessionCookie(request) })
}
