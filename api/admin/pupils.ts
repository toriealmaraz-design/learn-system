import { audit } from '../../server/audit'
import { requireAdmin } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, error, json, readJson } from '../../server/http'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  const sql = getSql()
  if (!sql) return databaseMissing()
  const session = await requireAdmin(sql, request)
  if (session instanceof Response) return session
  const parentId = session.parent.id

  if (request.method === 'GET') {
    const pendingRows = await sql`
      select p.id, p.full_name, p.username, p.guardian_consented_at, p.created_at,
        c.id as class_id, c.name as class_name, c.level as class_level
      from pupil_accounts p
      join school_classes c on c.id = p.class_id
      where c.created_by = ${parentId} and p.status = 'pending'
      order by p.created_at desc
    `
    const approvedRows = await sql`
      select p.id, p.full_name, p.username, p.approved_at, p.last_login_at,
        c.id as class_id, c.name as class_name, c.level as class_level
      from pupil_accounts p
      join school_classes c on c.id = p.class_id
      where c.created_by = ${parentId} and p.status in ('approved', 'active')
      order by p.approved_at desc nulls last, p.created_at desc
    `
    return json({
      ok: true,
      pending: pendingRows.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        username: row.username,
        classId: row.class_id,
        className: row.class_name,
        classLevel: row.class_level,
        guardianConsented: Boolean(row.guardian_consented_at),
        createdAt: row.created_at,
      })),
      approved: approvedRows.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        username: row.username,
        classId: row.class_id,
        className: row.class_name,
        classLevel: row.class_level,
        approvedAt: row.approved_at,
        lastLoginAt: row.last_login_at,
      })),
    })
  }

  if (request.method === 'POST') {
    const body = (await readJson(request)) as Record<string, unknown> | null
    const action = String(body?.action ?? '')
    const id = String(body?.id ?? '').trim()
    if (action !== 'approve' && action !== 'decline') return error('Unknown action')
    if (!id || id.length > 80) return error('Learner request not found', 404)

    const rows = await sql`
      select p.id, p.status, p.guardian_consented_at
      from pupil_accounts p
      where p.id = ${id}
        and p.class_id in (select id from school_classes where created_by = ${parentId})
      limit 1
    `
    const pupil = rows[0] as { id: string; status: string; guardian_consented_at: unknown } | undefined
    if (!pupil) return error('Learner request not found', 404)
    if (pupil.status !== 'pending') return error('This request has already been handled.', 409)

    if (action === 'approve') {
      if (!pupil.guardian_consented_at) {
        return error('Guardian consent has not been recorded for this learner yet.')
      }
      await sql`
        update pupil_accounts
        set status = 'approved', approved_at = now(), approved_by = ${parentId}
        where id = ${id} and status = 'pending'
      `
      await audit(sql, parentId, 'pupil.approve', { pupilId: id })
      return json({ ok: true })
    }

    await sql`update pupil_accounts set status = 'disabled' where id = ${id} and status = 'pending'`
    await audit(sql, parentId, 'pupil.decline', { pupilId: id })
    return json({ ok: true })
  }

  return error('Method not allowed', 405)
}
