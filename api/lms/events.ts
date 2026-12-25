import { getSessionParent } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, error, json, readJson } from '../../server/http'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  const sql = getSql()
  if (!sql) return databaseMissing()
  const session = await getSessionParent(sql, request)
  if (!session) return error('Please sign in.', 401)

  if (request.method !== 'POST') return error('Method not allowed', 405)
  const body = (await readJson(request)) as Record<string, unknown> | null
  const learnerId = String(body?.learnerId ?? '')
  const eventType = String(body?.eventType ?? '').trim().slice(0, 64)
  const lessonId = body?.lessonId ? String(body.lessonId) : null
  const activityId = body?.activityId ? String(body.activityId) : null
  const meta = (body?.meta && typeof body.meta === 'object') ? body.meta : {}
  if (!learnerId || !eventType) return error('learnerId and eventType required')

  const owned = await sql`select 1 from child_profiles where id=${learnerId} and parent_id=${session.parent.id} limit 1`
  if (owned.length === 0) return error('Learner not found', 404)

  await sql`
    insert into lms_events (learner_id, lesson_id, activity_id, event_type, meta_json)
    values (${learnerId}, ${lessonId}, ${activityId}, ${eventType}, ${JSON.stringify(meta)}::jsonb)
  `
  return json({ ok: true })
}
