import { audit } from '../../server/audit'
import { requireAdmin } from '../../server/auth'
import { databaseMissing, getSql, type Sql } from '../../server/db'
import { checkOrigin, error, json, readJson } from '../../server/http'
import { schoolClassSchema } from '../../server/validation'

export const config = { runtime: 'edge' }

/** No 0/O/1/I, so codes can be read out in class without mix-ups. */
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function newJoinCode(level: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4))
  const suffix = Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join('')
  return `${level}-${suffix}`
}

async function listClasses(sql: Sql, parentId: string) {
  const rows = await sql`
    select c.id, c.name, c.level, c.join_code, c.created_at,
      (select count(*)::int from pupil_accounts p where p.class_id = c.id and p.status = 'pending') as pending_count,
      (select count(*)::int from pupil_accounts p where p.class_id = c.id and p.status in ('approved', 'active')) as approved_count
    from school_classes c
    where c.created_by = ${parentId}
    order by c.created_at desc
  `
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    level: row.level,
    joinCode: row.join_code,
    pendingCount: row.pending_count,
    approvedCount: row.approved_count,
    createdAt: row.created_at,
  }))
}

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  const sql = getSql()
  if (!sql) return databaseMissing()
  const session = await requireAdmin(sql, request)
  if (session instanceof Response) return session
  const parentId = session.parent.id

  if (request.method === 'GET') {
    return json({ ok: true, classes: await listClasses(sql, parentId) })
  }

  if (request.method === 'POST') {
    const parsed = schoolClassSchema.safeParse(await readJson(request))
    if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Check the class details')
    const { name, level } = parsed.data
    const id = `cls_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`

    let joinCode: string | null = null
    for (let attempt = 0; attempt < 5 && !joinCode; attempt += 1) {
      const candidate = newJoinCode(level)
      const inserted = await sql`
        insert into school_classes (id, name, level, join_code, created_by)
        values (${id}, ${name}, ${level}, ${candidate}, ${parentId})
        on conflict (join_code) do nothing
        returning id
      `
      if (inserted.length > 0) joinCode = candidate
    }
    if (!joinCode) return error('Could not create a join code right now. Please try again.', 500)

    await audit(sql, parentId, 'school.class.create', { id })
    return json({ ok: true, id, joinCode, classes: await listClasses(sql, parentId) })
  }

  return error('Method not allowed', 405)
}
