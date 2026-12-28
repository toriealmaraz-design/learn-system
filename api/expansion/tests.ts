import { z } from 'zod'
import { requireAdmin } from '../../server/auth'
import { getSql, databaseMissing } from '../../server/db'
import { getPupilSession } from '../../server/pupil-session'
import { checkOrigin, error, json, readJson } from '../../server/http'
import { assessmentSchema, canStart, deadline, markAssessment, publicAssessment, type Assessment } from '../../src/lib/expansion/rules'
export const config = { runtime: 'edge' }
const actionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('start'), testId: z.string().min(1).max(100) }),
  z.object({ action: z.literal('submit'), testId: z.string().min(1).max(100), answers: z.record(z.string().max(80), z.number().int().min(0).max(4)) }),
])
export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request); if (origin) return origin
  const sql = getSql(); if (!sql) return databaseMissing()
  const url = new URL(request.url)
  if (url.searchParams.get('admin') === '1') {
    const admin = await requireAdmin(sql, request); if (admin instanceof Response) return admin
    if (request.method === 'GET') {
      const tests = await sql`select id, definition from study_assessments order by created_at desc`
      const attempts = await sql`select a.id,a.test_id,a.pupil_id,a.score,a.submitted_at,a.reviewed_at,a.feedback,a.answers from study_test_attempts a order by a.started_at desc`
      return json({ ok: true, tests, attempts })
    }
    if (request.method !== 'POST') return error('Method not allowed', 405)
    const parsed = assessmentSchema.safeParse(await readJson(request)); if (!parsed.success) return error(parsed.error.issues[0].message)
    const id = crypto.randomUUID()
    await sql`insert into study_assessments (id,creator_id,definition) values (${id},${admin.parent.id},${JSON.stringify(parsed.data)}::jsonb)`
    return json({ ok: true, id })
  }
  const session = await getPupilSession(sql, request)
  if (!session || !['approved', 'active'].includes(session.pupil.status)) return error('Approved learner sign-in required', 401)
  const pupil = session.pupil
  if (request.method === 'GET') {
    const tests = await sql`select id,definition from study_assessments where definition->>'classId'=${pupil.level} order by created_at desc`
    const attempts = await sql`select id,test_id,started_at,submitted_at,score,reviewed_at,feedback from study_test_attempts where pupil_id=${pupil.id}`
    return json({ ok: true, tests: tests.map(row => ({ id: row.id, definition: publicAssessment(row.definition as Assessment) })), attempts })
  }
  if (request.method !== 'POST') return error('Method not allowed', 405)
  const parsed = actionSchema.safeParse(await readJson(request)); if (!parsed.success) return error('Invalid attempt')
  const body = parsed.data
  const rows = await sql`select definition from study_assessments where id=${body.testId} limit 1`
  if (!rows.length) return error('Test not found', 404)
  const test = assessmentSchema.parse(rows[0].definition)
  if (test.classId !== pupil.level) return error('Test not assigned to your class', 403)
  if (body.action === 'start') {
    if (!canStart(test, Date.now(), pupil.level ?? '')) return error('Test is outside its scheduled window', 409)
    await sql`insert into study_test_attempts (id,test_id,pupil_id) values (${crypto.randomUUID()},${body.testId},${pupil.id}) on conflict (test_id,pupil_id) do nothing`
    const attempts = await sql`select id,started_at,submitted_at from study_test_attempts where test_id=${body.testId} and pupil_id=${pupil.id}`
    if (attempts[0].submitted_at) return error('This test was already submitted', 409)
    if (Date.now() > deadline(test, String(attempts[0].started_at))) return error('Your test time has ended', 409)
    return json({ ok: true, attempt: attempts[0] })
  }
  const attempts = await sql`select id,started_at,submitted_at from study_test_attempts where test_id=${body.testId} and pupil_id=${pupil.id} limit 1`
  if (!attempts.length || attempts[0].submitted_at) return error('Start this test first; submitted attempts cannot be changed', 409)
  if (Date.now() > deadline(test, String(attempts[0].started_at))) return error('Your test time has ended; ask your teacher for help', 409)
  if (Object.keys(body.answers).some(id => !test.questions.some(q => q.id === id)) || test.questions.some(q => body.answers[q.id] !== undefined && body.answers[q.id] >= q.options.length)) return error('Invalid question or answer')
  const marked = markAssessment(test, body.answers)
  const updated = await sql`update study_test_attempts set answers=${JSON.stringify(body.answers)}::jsonb,score=${marked.score},submitted_at=now() where id=${attempts[0].id} and submitted_at is null and now() < ${new Date(deadline(test, String(attempts[0].started_at))).toISOString()}::timestamptz returning id`
  if (!updated.length) return error('Attempt already submitted', 409)
  return json({ ok: true, ...marked })
}
