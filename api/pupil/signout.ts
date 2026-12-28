import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, error, json } from '../../server/http'
import { clearPupilSessionCookie, deletePupilSession } from '../../server/pupil-session'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)
  const sql = getSql()
  if (!sql) return databaseMissing()
  await deletePupilSession(sql, request)
  return json({ ok: true }, 200, { 'set-cookie': clearPupilSessionCookie(request) })
}
