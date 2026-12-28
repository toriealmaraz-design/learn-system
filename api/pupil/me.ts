import { databaseMissing, getSql } from '../../server/db'
import { error, json } from '../../server/http'
import { getPupilSession, pupilPublicData } from '../../server/pupil-session'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') return error('Method not allowed', 405)
  const sql = getSql()
  if (!sql) return databaseMissing()
  const session = await getPupilSession(sql, request)
  if (!session) return error('Sign in required', 401)
  if (session.pupil.status !== 'approved' && session.pupil.status !== 'active') {
    return error('Your account is no longer approved.', 403)
  }
  void sql`update pupil_sessions set last_seen_at = now() where token_hash = ${session.tokenHash}`.catch(() => {})
  return json({ ok: true, pupil: pupilPublicData(session.pupil) })
}
