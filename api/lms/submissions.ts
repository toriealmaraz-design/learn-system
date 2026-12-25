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

  if (request.method === 'POST') {
    const body = (await readJson(request)) as Record<string, unknown> | null
    const learnerId = String(body?.learnerId ?? '')
    const lessonId = String(body?.lessonId ?? '')
    const note = String(body?.note ?? '').trim().slice(0, 2000)
    if (!learnerId || !lessonId || !note) return error('learnerId, lessonId and note are required')
    const owned = await sql`select 1 from child_profiles where id=${learnerId} and parent_id=${session.parent.id} limit 1`
    if (owned.length === 0) return error('Learner not found', 404)
    const id = `sub-${crypto.randomUUID().slice(0, 12)}`
    await sql`
      insert into lms_submissions (id, learner_id, lesson_id, note)
      values (${id}, ${learnerId}, ${lessonId}, ${note})
    `
    return json({ ok: true, id })
  }
  return error('Method not allowed', 405)
}
