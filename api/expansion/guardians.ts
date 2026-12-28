import { getSessionParent, requireAdmin } from '../../server/auth'
import { getSql, databaseMissing } from '../../server/db'
import { checkOrigin, error, json, readJson } from '../../server/http'
import { hashPassword } from '../../server/password'
import { emailSchema, passwordSchema } from '../../server/validation'
import { z } from 'zod'
export const config = { runtime: 'edge' }
const linkSchema = z.object({ email: emailSchema, password: passwordSchema.optional(), pupilId: z.string().min(1).max(100), nickname: z.string().trim().min(1).max(20) })
export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request); if (origin) return origin
  const sql = getSql(); if (!sql) return databaseMissing()
  if (request.method === 'GET') {
    const session = await getSessionParent(sql, request, true)
    if (!session) return error('Sign in required', 401)
    const rows = await sql`select l.pupil_id, l.nickname, p.level from guardian_links l join pupil_accounts p on p.id=l.pupil_id where l.guardian_id=${session.parent.id} order by l.nickname`
    const children = await Promise.all(rows.map(async row => {
      const progress = await sql`select t.definition->>'title' as title, a.score, a.submitted_at, a.reviewed_at, a.feedback from study_test_attempts a join study_assessments t on t.id=a.test_id where a.pupil_id=${row.pupil_id} and a.submitted_at is not null order by a.submitted_at desc`
      const summaries = await sql`select completed,mastered,total,updated_at from study_practice_summaries where pupil_id=${row.pupil_id}`
      return { nickname: row.nickname, classId: row.level, progress, practice: summaries[0] ?? null }
    }))
    return json({ ok: true, children })
  }
  const session = await requireAdmin(sql, request); if (session instanceof Response) return session
  const body = await readJson(request)
  if (request.method === 'DELETE') {
    const parsed = z.object({ guardianId: z.string().min(1), pupilId: z.string().min(1) }).safeParse(body)
    if (!parsed.success) return error('Guardian and pupil IDs required')
    await sql`delete from guardian_links where guardian_id=${parsed.data.guardianId} and pupil_id=${parsed.data.pupilId}`
    return json({ ok: true })
  }
  if (request.method !== 'POST') return error('Method not allowed', 405)
  const parsed = linkSchema.safeParse(body); if (!parsed.success) return error(parsed.error.issues[0].message)
  const { email, password, pupilId, nickname } = parsed.data
  const pupil = await sql`select id from pupil_accounts where id=${pupilId} and status in ('approved','active') limit 1`
  if (!pupil.length) return error('Approved learner not found', 404)
  const existing = await sql`select id, role from parent_accounts where email=${email} limit 1`
  if (existing.length && existing[0].role !== 'guardian') return error('This email belongs to a non-guardian account', 409)
  if (!existing.length && !password) return error('New guardian accounts require an initial password')
  const guardianId = String(existing[0]?.id ?? crypto.randomUUID())
  const hash = !existing.length ? await hashPassword(password!) : null
  await sql.transaction([
    ...(!existing.length ? [sql`insert into parent_accounts (id,email,password_hash,role,consent_at) values (${guardianId},${email},${hash},'guardian',now())`] : []),
    sql`insert into guardian_links (guardian_id,pupil_id,nickname) values (${guardianId},${pupilId},${nickname}) on conflict (guardian_id,pupil_id) do update set nickname=excluded.nickname`,
  ])
  return json({ ok: true, guardianId })
}
