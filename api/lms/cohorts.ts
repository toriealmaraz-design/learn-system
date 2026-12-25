import { audit } from '../../server/audit'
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
    const cohorts = await sql`
      select c.id, c.name, c.level, c.track, c.academic_year, c.term, c.created_at,
        count(e.id)::int as learner_count
      from lms_cohorts c
      left join lms_enrollments e on e.cohort_id = c.id and e.status = 'active'
      where c.created_by = ${parentId}
      group by c.id
      order by c.created_at desc
    `
    const learners = await sql`
      select id, nickname, avatar_id, class_id, created_at
      from child_profiles where parent_id = ${parentId} order by created_at
    `
    const enrollments = await sql`
      select e.id, e.cohort_id, e.child_profile_id, e.status
      from lms_enrollments e
      join lms_cohorts c on c.id = e.cohort_id
      where c.created_by = ${parentId}
    `
    return json({ ok: true, cohorts, learners, enrollments })
  }

  if (request.method === 'POST') {
    const body = (await readJson(request)) as Record<string, unknown> | null
    const action = String(body?.action ?? 'create')
    if (action === 'create') {
      const name = String(body?.name ?? '').trim().slice(0, 80)
      const level = String(body?.level ?? 'B4')
      const term = String(body?.term ?? '').trim().slice(0, 40)
      const academicYear = String(body?.academicYear ?? '').trim().slice(0, 40)
      if (!name) return error('Cohort name is required')
      if (!['B1','B2','B3','B4','B5','B6','B7','B8','B9'].includes(level)) return error('Invalid level')
      const id = `cohort-${crypto.randomUUID().slice(0, 8)}`
      await sql`
        insert into lms_cohorts (id, name, level, term, academic_year, created_by)
        values (${id}, ${name}, ${level}, ${term}, ${academicYear}, ${parentId})
      `
      await audit(sql, parentId, 'lms.cohort.create', { id })
      return json({ ok: true, id })
    }
    if (action === 'enroll') {
      const cohortId = String(body?.cohortId ?? '')
      const childProfileId = String(body?.childProfileId ?? '')
      const ownedCohort = await sql`select 1 from lms_cohorts where id=${cohortId} and created_by=${parentId} limit 1`
      const ownedChild = await sql`select 1 from child_profiles where id=${childProfileId} and parent_id=${parentId} limit 1`
      if (ownedCohort.length === 0 || ownedChild.length === 0) return error('Cohort or learner not found', 404)
      const id = `enr-${crypto.randomUUID().slice(0, 8)}`
      await sql`
        insert into lms_enrollments (id, cohort_id, child_profile_id)
        values (${id}, ${cohortId}, ${childProfileId})
        on conflict (cohort_id, child_profile_id) do update set status='active'
      `
      return json({ ok: true })
    }
    return error('Unknown action')
  }

  if (request.method === 'DELETE') {
    const id = new URL(request.url).searchParams.get('id')?.trim()
    if (!id) return error('id required')
    await sql`delete from lms_cohorts where id=${id} and created_by=${parentId}`
    return json({ ok: true })
  }

  return error('Method not allowed', 405)
}
