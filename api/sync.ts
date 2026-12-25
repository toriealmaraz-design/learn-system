import { audit } from '../server/audit'
import { getSessionParent } from '../server/auth'
import { databaseMissing, getSql } from '../server/db'
import { checkOrigin, error, json } from '../server/http'
import { MAX_SYNC_BYTES, syncEnvelopeSchema } from '../server/validation'

export const config = { runtime: 'edge' }

/** Authenticated family snapshot: one JSON backup for all children under a parent account. */
export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError

  const sql = getSql()
  if (!sql) return databaseMissing()

  const session = await getSessionParent(sql, request)
  if (!session) return error('Please sign in to use cloud sync.', 401)
  const parentId = session.parent.id

  if (request.method === 'GET') {
    const rows = await sql`
      select payload, profile_count, exported_at, updated_at
      from family_snapshots where parent_id = ${parentId} limit 1
    `
    const row = rows[0] as
      | { payload: unknown; profile_count: number; exported_at: string; updated_at: string }
      | undefined
    if (!row) return json({ ok: true, snapshot: null })
    return json({
      ok: true,
      snapshot: {
        payload: row.payload,
        profileCount: row.profile_count,
        exportedAt: row.exported_at,
        updatedAt: row.updated_at,
      },
    })
  }

  if (request.method === 'POST') {
    const raw = await request.text()
    if (raw.length > MAX_SYNC_BYTES) return error('Backup is too large (8 MB limit).', 413)
    let parsedJson: unknown
    try {
      parsedJson = JSON.parse(raw)
    } catch {
      return error('Invalid JSON body')
    }
    const parsed = syncEnvelopeSchema.safeParse(parsedJson)
    if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Invalid backup')
    const snapshot = parsed.data
    const profiles = snapshot.data.profiles
    const payloadJson = JSON.stringify(snapshot)

    await sql.transaction([
      sql`
        insert into family_snapshots (parent_id, profile_count, payload, exported_at, updated_at)
        values (${parentId}, ${profiles.length}, ${payloadJson}::jsonb, ${snapshot.exportedAt}, now())
        on conflict (parent_id) do update set
          profile_count = excluded.profile_count,
          payload = excluded.payload,
          exported_at = excluded.exported_at,
          updated_at = now()
      `,
      ...profiles.map((profile) =>
        sql`
          insert into child_profiles (id, parent_id, nickname, avatar_id, class_id, updated_at)
          values (${profile.id}, ${parentId}, ${profile.nickname}, ${profile.avatarId}, ${profile.classId}, now())
          on conflict (id) do update set
            nickname = excluded.nickname,
            avatar_id = excluded.avatar_id,
            class_id = excluded.class_id,
            updated_at = now()
          where child_profiles.parent_id = excluded.parent_id
        `,
      ),
    ])
    await audit(sql, parentId, 'sync.push', { profiles: profiles.length })
    return json({ ok: true, profileCount: profiles.length, savedAt: new Date().toISOString() })
  }

  if (request.method === 'DELETE') {
    await sql`delete from family_snapshots where parent_id = ${parentId}`
    await audit(sql, parentId, 'sync.delete_backup')
    return json({ ok: true })
  }

  return error('Method not allowed', 405)
}
