import { getSessionParent } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { error, json } from '../../server/http'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') return error('Method not allowed', 405)
  const sql = getSql()
  if (!sql) return databaseMissing()

  const session = await getSessionParent(sql, request, true)
  if (!session) return json({ ok: true, parent: null })

  if (session.parent.role === 'guardian') return json({ ok: true, parent: { id: session.parent.id, email: session.parent.email, createdAt: session.parent.created_at, role: 'guardian' } })

  const [profiles, snapshot, assignments] = await Promise.all([
    sql`select id, nickname, avatar_id, class_id, created_at from child_profiles where parent_id = ${session.parent.id} order by created_at`,
    sql`select profile_count, exported_at, updated_at from family_snapshots where parent_id = ${session.parent.id} limit 1`,
    sql`select count(*)::int as count from assignments where parent_id = ${session.parent.id}`,
  ])

  return json({
    ok: true,
    parent: {
      id: session.parent.id,
      email: session.parent.email,
      createdAt: session.parent.created_at,
      role: session.parent.role,
    },
    childProfiles: profiles,
    snapshot: snapshot[0]
      ? {
          profileCount: (snapshot[0] as { profile_count: number }).profile_count,
          exportedAt: (snapshot[0] as { exported_at: string }).exported_at,
          updatedAt: (snapshot[0] as { updated_at: string }).updated_at,
        }
      : null,
    assignmentCount: (assignments[0] as { count: number } | undefined)?.count ?? 0,
  })
}
