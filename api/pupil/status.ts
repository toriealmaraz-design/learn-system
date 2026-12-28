import { hitThrottle } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, error, getClientIpKey, json } from '../../server/http'

export const config = { runtime: 'edge' }

/** Lets a waiting learner see whether an admin has approved their request. */
export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'GET') return error('Method not allowed', 405)
  const sql = getSql()
  if (!sql) return databaseMissing()

  const requestId = new URL(request.url).searchParams.get('requestId')?.trim() ?? ''
  if (!requestId || requestId.length > 80 || !/^pup_[A-Za-z0-9]+$/.test(requestId)) {
    return error('Request not found', 404)
  }
  if (!(await hitThrottle(sql, `pupil-status:${getClientIpKey(request)}`, 120, 15))) {
    return error('Too many checks. Wait a few minutes and try again.', 429)
  }

  const rows = await sql`select status, approved_at from pupil_accounts where id = ${requestId} limit 1`
  const pupil = rows[0] as { status: string; approved_at: string | null } | undefined
  if (!pupil) return error('Request not found', 404)
  return json({ ok: true, status: pupil.status, approvedAt: pupil.approved_at })
}
