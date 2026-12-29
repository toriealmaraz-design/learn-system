import { z } from 'zod'
import { getSql, databaseMissing } from '../../server/db'
import { getPupilSession } from '../../server/pupil-session'
import { checkOrigin, error, json, readJson } from '../../server/http'

export const config = { runtime: 'edge' }

function makeCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  for (let i = 0; i < 8; i++) code += alphabet[bytes[i] % alphabet.length]
  return code
}

export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request)
  if (origin) return origin
  const sql = getSql()
  if (!sql) return databaseMissing()

  if (request.method === 'GET') {
    const code = new URL(request.url).searchParams.get('code')?.trim().toUpperCase() ?? ''
    if (!code) return error('Share code required', 400)
    const rows = await sql`select s.pupil_id, p.full_name, p.level, p.username from study_share_codes s join pupil_accounts p on p.id=s.pupil_id where s.code=${code} and (s.expires_at is null or s.expires_at > now()) limit 1`
    const row = rows[0] as { pupil_id: string; full_name: string; level: string; username: string } | undefined
    if (!row) return error('This share code is not valid or has expired.', 404)
    const progress = await sql`select t.definition->>'title' as title, a.score, a.submitted_at, a.reviewed_at, a.feedback from study_test_attempts a join study_assessments t on t.id=a.test_id where a.pupil_id=${row.pupil_id} and a.submitted_at is not null order by a.submitted_at desc`
    const summaries = await sql`select completed,mastered,total,updated_at from study_practice_summaries where pupil_id=${row.pupil_id}`
    return json({ ok: true, nickname: row.full_name, classId: row.level, username: row.username, progress, practice: summaries[0] ?? null })
  }

  if (request.method === 'POST') {
    const session = await getPupilSession(sql, request)
    if (!session || !['approved', 'active'].includes(session.pupil.status)) return error('Approved learner sign-in required', 401)
    const parsed = z.object({ revoke: z.string().optional() }).safeParse(await readJson(request).catch(() => ({})))
    if (!parsed.success) return error('Invalid request')
    if (parsed.data.revoke) {
      await sql`delete from study_share_codes where code=${parsed.data.revoke} and pupil_id=${session.pupil.id}`
      return json({ ok: true, revoked: true })
    }
    // Reuse an existing code if present, otherwise create one.
    const existing = await sql`select code from study_share_codes where pupil_id=${session.pupil.id} order by created_at desc limit 1`
    if (existing.length) return json({ ok: true, code: existing[0].code })
    const code = makeCode()
    await sql`insert into study_share_codes (code,pupil_id) values (${code},${session.pupil.id})`
    return json({ ok: true, code })
  }

  if (request.method === 'DELETE') {
    const session = await getPupilSession(sql, request)
    if (!session) return error('Approved learner sign-in required', 401)
    const parsed = z.object({ code: z.string().min(1) }).safeParse(await readJson(request))
    if (!parsed.success) return error('Code required')
    await sql`delete from study_share_codes where code=${parsed.data.code} and pupil_id=${session.pupil.id}`
    return json({ ok: true })
  }

  return error('Method not allowed', 405)
}
