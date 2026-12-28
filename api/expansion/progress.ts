import { z } from 'zod'
import manifest from '../../src/content/lessons/manifest.json'
import { getSql, databaseMissing } from '../../server/db'
import { getPupilSession } from '../../server/pupil-session'
import { checkOrigin, error, json, readJson } from '../../server/http'
export const config = { runtime: 'edge' }
export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request); if (origin) return origin
  if (request.method !== 'POST') return error('Method not allowed', 405)
  const sql = getSql(); if (!sql) return databaseMissing()
  const session = await getPupilSession(sql, request)
  if (!session || !['approved','active'].includes(session.pupil.status)) return error('Approved learner sign-in required', 401)
  const parsed = z.object({ completed: z.array(z.string().max(120)).max(500), mastered: z.array(z.string().max(120)).max(500) }).safeParse(await readJson(request))
  if (!parsed.success) return error('Invalid practice summary')
  const ids = new Set(manifest.filter(e => e.status === 'checked' && e.classId === session.pupil.level).map(e => e.id))
  const completed = new Set(parsed.data.completed.filter(id => ids.has(id)))
  const mastered = new Set(parsed.data.mastered.filter(id => completed.has(id)))
  await sql`insert into study_practice_summaries (pupil_id,completed,mastered,total) values (${session.pupil.id},${completed.size},${mastered.size},${ids.size}) on conflict (pupil_id) do update set completed=excluded.completed,mastered=excluded.mastered,total=excluded.total,updated_at=now()`
  return json({ ok: true })
}
