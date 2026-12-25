import { neon } from '@neondatabase/serverless'

type SyncPayload = {
  profileId: string
  nickname?: string
  classId?: string
  exportedAt: string
  data: unknown
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

function getDbUrl() {
  return process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || ''
}

async function readBody(request: Request): Promise<SyncPayload | null> {
  try {
    return (await request.json()) as SyncPayload
  } catch {
    return null
  }
}

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const dbUrl = getDbUrl()
  if (!dbUrl) {
    return json({ ok: false, error: 'Database not configured. Set DATABASE_URL in Vercel/ environment.' }, 503)
  }

  const requiredSecret = process.env.SYNC_SECRET || ''
  if (requiredSecret) {
    const provided = request.headers.get('x-sync-key') || ''
    if (provided !== requiredSecret) return json({ ok: false, error: 'Unauthorized' }, 401)
  }

  const sql = neon(dbUrl)

  if (request.method === 'GET') {
    const url = new URL(request.url)
    const profileId = url.searchParams.get('profileId')?.trim()
    if (!profileId) return json({ ok: false, error: 'profileId is required' }, 400)

    const rows = await sql`
      select profile_id, nickname, class_id, payload, exported_at, updated_at
      from sync_snapshots
      where profile_id = ${profileId}
      limit 1
    `
    const row = rows[0] as Record<string, unknown> | undefined
    if (!row) return json({ ok: true, snapshot: null })
    return json({
      ok: true,
      snapshot: {
        profileId: row.profile_id,
        nickname: row.nickname,
        classId: row.class_id,
        payload: row.payload,
        exportedAt: row.exported_at,
        updatedAt: row.updated_at,
      },
    })
  }

  if (request.method === 'POST') {
    const body = await readBody(request)
    if (!body?.profileId || !body.exportedAt || body.data === undefined) {
      return json({ ok: false, error: 'profileId, exportedAt and data are required' }, 400)
    }

    await sql`
      insert into sync_snapshots (profile_id, nickname, class_id, payload, exported_at, updated_at)
      values (${body.profileId}, ${body.nickname ?? ''}, ${body.classId ?? ''}, ${JSON.stringify(body.data)}::jsonb, ${body.exportedAt}, now())
      on conflict (profile_id) do update set
        nickname = excluded.nickname,
        class_id = excluded.class_id,
        payload = excluded.payload,
        exported_at = excluded.exported_at,
        updated_at = now()
    `

    return json({ ok: true, profileId: body.profileId, savedAt: new Date().toISOString() })
  }

  if (request.method === 'DELETE') {
    const url = new URL(request.url)
    const profileId = url.searchParams.get('profileId')?.trim()
    if (!profileId) return json({ ok: false, error: 'profileId is required' }, 400)
    await sql`delete from sync_snapshots where profile_id = ${profileId}`
    return json({ ok: true })
  }

  return json({ ok: false, error: 'Method not allowed' }, 405)
}
