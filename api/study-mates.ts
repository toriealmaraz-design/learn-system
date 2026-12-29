import { z } from 'zod'
import { getSql, databaseMissing } from '../server/db'
import { getPupilSession } from '../server/pupil-session'
import { checkOrigin, error, json, readJson } from '../server/http'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const origin = checkOrigin(request)
  if (origin) return origin
  const sql = getSql()
  if (!sql) return databaseMissing()

  const session = await getPupilSession(sql, request)
  if (!session || !['approved', 'active'].includes(session.pupil.status)) {
    return error('Approved learner sign-in required', 401)
  }
  const pupilId = session.pupil.id

  if (request.method === 'GET') {
    const rows = await sql`
      select p.id, p.username, p.full_name
      from study_mates m
      join pupil_accounts p on p.id = m.mate_pupil_id
      where m.pupil_id = ${pupilId}
      order by m.created_at desc
    `
    const mates = (rows as { id: string; username: string; full_name: string }[]).map((r) => ({
      id: r.id,
      username: r.username,
      name: r.full_name,
    }))
    return json({ ok: true, mates })
  }

  if (request.method === 'POST') {
    const parsed = z.object({ username: z.string().trim().min(1).max(60) }).safeParse(await readJson(request))
    if (!parsed.success) return error('Username required')
    const rows = await sql`
      select id, username from pupil_accounts
      where username = ${parsed.data.username.toLowerCase()} and status in ('approved', 'active')
      limit 1
    `
    const mate = rows[0] as { id: string; username: string } | undefined
    if (!mate) return error('No approved learner with that username.', 404)
    if (mate.id === pupilId) return error('You cannot add yourself.', 400)
    await sql`
      insert into study_mates (pupil_id, mate_pupil_id)
      values (${pupilId}, ${mate.id})
      on conflict (pupil_id, mate_pupil_id) do nothing
    `
    return json({ ok: true, mate: { id: mate.id, username: mate.username } })
  }

  if (request.method === 'DELETE') {
    const parsed = z.object({ mateId: z.string().min(1).optional(), username: z.string().optional() }).safeParse(await readJson(request))
    if (!parsed.success) return error('Invalid request')
    let mateId = parsed.data.mateId
    if (!mateId && parsed.data.username) {
      const rows = await sql`select id from pupil_accounts where username = ${parsed.data.username.toLowerCase()} limit 1`
      mateId = (rows[0] as { id: string } | undefined)?.id
    }
    if (!mateId) return error('Mate required')
    await sql`delete from study_mates where pupil_id = ${pupilId} and mate_pupil_id = ${mateId}`
    return json({ ok: true })
  }

  return error('Method not allowed', 405)
}