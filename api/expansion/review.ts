import { z } from 'zod'
import { requireAdmin } from '../../server/auth'
import { getSql, databaseMissing } from '../../server/db'
import { checkOrigin, error, json, readJson } from '../../server/http'
export const config = { runtime: 'edge' }
export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request); if (origin) return origin
  if (request.method !== 'POST') return error('Method not allowed', 405)
  const sql = getSql(); if (!sql) return databaseMissing()
  const admin = await requireAdmin(sql, request); if (admin instanceof Response) return admin
  const parsed = z.object({ attemptId: z.string().min(1), feedback: z.string().trim().min(1).max(2000) }).safeParse(await readJson(request))
  if (!parsed.success) return error('Attempt and teacher feedback required')
  const rows = await sql`update study_test_attempts set reviewed_at=now(),reviewed_by=${admin.parent.id},feedback=${parsed.data.feedback} where id=${parsed.data.attemptId} and submitted_at is not null and reviewed_at is null returning id`
  if (!rows.length) return error('Submitted, unreviewed attempt not found', 409)
  return json({ ok: true })
}
