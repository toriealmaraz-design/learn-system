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
  if (!session) return error('Please sign in as instructor/parent.', 401)
  const parentId = session.parent.id

  if (request.method === 'GET') {
    const items = await sql`
      select s.id, s.learner_id, p.nickname, s.lesson_id, s.activity_id, s.note, s.status, s.created_at
      from lms_submissions s
      join child_profiles p on p.id = s.learner_id
      where p.parent_id=${parentId} and s.status='pending_review'
      order by s.created_at desc
      limit 100
    `
    return json({ ok: true, items })
  }

  if (request.method === 'POST') {
    const body = (await readJson(request)) as Record<string, unknown> | null
    const id = String(body?.id ?? '')
    const status = String(body?.status ?? 'approved')
    const feedback = String(body?.feedback ?? '').slice(0, 1000)
    if (!id) return error('id required')
    if (!['approved','needs_changes'].includes(status)) return error('Invalid status')
    await sql`
      update lms_submissions s
      set status=${status}, instructor_feedback=${feedback}, reviewed_at=now()
      from child_profiles p
      where s.id=${id} and s.learner_id=p.id and p.parent_id=${parentId}
    `
    return json({ ok: true })
  }

  return error('Method not allowed', 405)
}
