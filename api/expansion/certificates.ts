import { z } from 'zod'
import { requireAdmin } from '../../server/auth'
import { getSql, databaseMissing } from '../../server/db'
import { getPupilSession } from '../../server/pupil-session'
import { checkOrigin, error, json, readJson } from '../../server/http'
import { certificateEligible } from '../../src/lib/expansion/rules'
export const config = { runtime: 'edge' }
export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request); if (origin) return origin
  const sql = getSql(); if (!sql) return databaseMissing()
  if (request.method === 'POST') {
    const admin = await requireAdmin(sql, request); if (admin instanceof Response) return admin
    const parsed = z.object({ attemptId: z.string().min(1).max(100) }).safeParse(await readJson(request))
    if (!parsed.success) return error('Attempt ID required')
    const rows = await sql`select score,submitted_at,reviewed_at from study_test_attempts where id=${parsed.data.attemptId}`
    const row = rows[0]
    if (!row || !certificateEligible({ score: row.score as number | null, reviewedAt: row.reviewed_at as string | null, submittedAt: row.submitted_at as string | null })) return error('Certificate needs a teacher-reviewed score of at least 70%', 409)
    await sql`insert into study_certificates (id,attempt_id,verified_by) values (${crypto.randomUUID()},${parsed.data.attemptId},${admin.parent.id}) on conflict (attempt_id) do nothing`
    return json({ ok: true })
  }
  if (request.method !== 'GET') return error('Method not allowed', 405)
  const session = await getPupilSession(sql, request)
  if (!session || !['approved', 'active'].includes(session.pupil.status)) return error('Approved learner sign-in required', 401)
  const certificates = await sql`select c.id,c.issued_at,t.definition->>'title' as title,t.definition->>'classId' as class_id,t.definition->>'subjectId' as subject_id,a.score from study_certificates c join study_test_attempts a on a.id=c.attempt_id join study_assessments t on t.id=a.test_id where a.pupil_id=${session.pupil.id} order by c.issued_at desc`
  return json({ ok: true, certificates })
}
