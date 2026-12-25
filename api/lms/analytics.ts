import { getSessionParent } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { error, json } from '../../server/http'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') return error('Method not allowed', 405)
  const sql = getSql()
  if (!sql) return databaseMissing()
  const session = await getSessionParent(sql, request)
  if (!session) return error('Please sign in as instructor/parent.', 401)
  const parentId = session.parent.id

  const learners = await sql`
    select id, nickname, class_id, created_at from child_profiles where parent_id=${parentId} order by created_at
  `
  const cohorts = await sql`select count(*)::int as count from lms_cohorts where created_by=${parentId}`
  const assignments = await sql`select count(*)::int as count from assignments where parent_id=${parentId}`
  const pendingSubmissions = await sql`
    select count(*)::int as count
    from lms_submissions s
    join child_profiles p on p.id = s.learner_id
    where p.parent_id=${parentId} and s.status='pending_review'
  `
  const recentEvents = await sql`
    select e.event_type, e.created_at, p.nickname
    from lms_events e
    join child_profiles p on p.id = e.learner_id
    where p.parent_id=${parentId}
    order by e.created_at desc limit 20
  `

  return json({
    ok: true,
    summary: {
      learners: learners.length,
      cohorts: Number((cohorts[0] as { count?: number } | undefined)?.count ?? 0),
      assignments: Number((assignments[0] as { count?: number } | undefined)?.count ?? 0),
      pendingSubmissions: Number((pendingSubmissions[0] as { count?: number } | undefined)?.count ?? 0),
    },
    learners,
    recentEvents,
  })
}
