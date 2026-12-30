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
        p.level, p.onboarding_subjects, p.goal,
        c.id as class_id, c.name as class_name, coalesce(c.level, p.level) as class_level
      from pupil_accounts p
      left join school_classes c on c.id = p.class_id
      where (c.created_by = ${parentId} or p.class_id is null) and p.status = 'pending'
      order by p.created_at desc
    `
    const approvedRows = await sql`
      select p.id, p.full_name, p.username, p.approved_at, p.last_login_at,
        p.level, p.onboarding_subjects, p.goal,
        c.id as class_id, c.name as class_name, coalesce(c.level, p.level) as class_level
      from pupil_accounts p
      left join school_classes c on c.id = p.class_id
      where (c.created_by = ${parentId} or p.class_id is null) and p.status in ('approved', 'active')
      order by p.approved_at desc nulls last, p.created_at desc
    `
    const declinedRows = await sql`
      select p.id, p.full_name, p.username, p.created_at,
        p.level, p.onboarding_subjects, p.goal,
        c.id as class_id, c.name as class_name, coalesce(c.level, p.level) as class_level
      from pupil_accounts p
      left join school_classes c on c.id = p.class_id
      where (c.created_by = ${parentId} or p.class_id is null) and p.status = 'disabled'
      order by p.created_at desc
    `
    return json({
      ok: true,
      declined: declinedRows.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        username: row.username,
        classId: row.class_id ?? null,
        className: row.class_name ?? 'No class assigned',
        classLevel: row.class_level ?? 'B4',
        level: row.level ?? 'B4',
        subjects: row.onboarding_subjects ? String(row.onboarding_subjects).split(',').filter(Boolean) : [],
        goal: row.goal ?? '',
        createdAt: row.created_at,
      })),
      pending: pendingRows.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        username: row.username,
        classId: row.class_id ?? null,
        className: row.class_name ?? 'No class assigned',
        classLevel: row.class_level ?? 'B4',
        level: row.level ?? 'B4',
        subjects: row.onboarding_subjects ? String(row.onboarding_subjects).split(',').filter(Boolean) : [],
        goal: row.goal ?? '',
        guardianConsented: Boolean(row.guardian_consented_at),
        createdAt: row.created_at,
      })),
      approved: approvedRows.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        username: row.username,
        classId: row.class_id ?? null,
        className: row.class_name ?? 'No class assigned',
        classLevel: row.class_level ?? 'B4',
        level: row.level ?? 'B4',
        subjects: row.onboarding_subjects ? String(row.onboarding_subjects).split(',').filter(Boolean) : [],
        goal: row.goal ?? '',
        approvedAt: row.approved_at,
        lastLoginAt: row.last_login_at,
      })),
    })
  }

  if (request.method === 'POST') {
    const body = (await readJson(request)) as Record<string, unknown> | null
    const action = String(body?.action ?? '')
    const id = String(body?.id ?? '').trim()
    if (action !== 'approve' && action !== 'decline' && action !== 'assign') return error('Unknown action')
    if (!id || id.length > 80) return error('Learner request not found', 404)

    if (action === 'assign') {
      const level = body?.level === undefined ? undefined : String(body.level).trim()
      const classId = body?.classId === undefined ? undefined : String(body.classId).trim()
      if (level !== undefined && !['B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3'].includes(level)) {
        return error('Invalid learning level')
      }
      if (classId !== undefined && classId !== '') {
        const owned = await sql`select id from school_classes where id = ${classId} and created_by = ${parentId} limit 1`
        if (owned.length === 0) return error('Class not found', 404)
      }
      const nextClassId = classId === undefined ? undefined : classId === '' ? null : classId
      const updated = await sql`
        update pupil_accounts p
        set level = coalesce(${level ?? null}, p.level),
            class_id = case when ${nextClassId !== undefined} then ${nextClassId ?? null}::text else p.class_id end
        where p.id = ${id}
          and (p.class_id is null or p.class_id in (select id from school_classes where created_by = ${parentId}))
        returning p.id, p.level, p.class_id
      `
      if (updated.length === 0) return error('Learner request not found', 404)
      await audit(sql, parentId, 'pupil.assign', { pupilId: id, level: updated[0].level, classId: updated[0].class_id })
      return json({ ok: true, level: updated[0].level, classId: updated[0].class_id })
    }

    const rows = await sql`
      select p.id, p.status, p.guardian_consented_at
      from pupil_accounts p
      left join school_classes c on c.id = p.class_id
      where p.id = ${id}
        and (p.class_id is null or c.created_by = ${parentId})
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
