import { audit } from '../server/audit'
import { getSessionParent } from '../server/auth'
import { databaseMissing, getSql } from '../server/db'
import { checkOrigin, error, json, readJson } from '../server/http'
import { assignmentInputSchema } from '../server/validation'

export const config = { runtime: 'edge' }

/** Postgres `date` values arrive as Date objects, so format them back to YYYY-MM-DD. */
function toDateOnly(value: unknown): string | null {
  if (!value) return null
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value).slice(0, 10)
}

/** Optional cloud share for parent-assigned lessons; local Dexie keeps working offline. */
export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError

  const sql = getSql()
  if (!sql) return databaseMissing()

  const session = await getSessionParent(sql, request)
  if (!session) return error('Please sign in first.', 401)
  const parentId = session.parent.id

  if (request.method === 'GET') {
    const rows = await sql`
      select id, child_profile_id, lesson_id, due_date, note, completed, created_at, updated_at
      from assignments
      where parent_id = ${parentId}
      order by due_date nulls last, created_at desc
    `
    return json({
      ok: true,
      assignments: rows.map((row) => ({
        id: row.id,
        childProfileId: row.child_profile_id,
        lessonId: row.lesson_id,
        dueDate: toDateOnly(row.due_date),
        note: row.note,
        completed: row.completed,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
    })
  }

  if (request.method === 'POST') {
    const parsed = assignmentInputSchema.safeParse(await readJson(request))
    if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Invalid assignment')

    const { id, childProfileId, lessonId, dueDate, note, completed } = parsed.data
    const owned = await sql`
      select 1 from child_profiles where id = ${childProfileId} and parent_id = ${parentId} limit 1
    `
    if (owned.length === 0) return error('That child profile is not linked to this account.', 403)

    await sql`
      insert into assignments (id, parent_id, child_profile_id, lesson_id, due_date, note, completed)
      values (${id}, ${parentId}, ${childProfileId}, ${lessonId}, ${dueDate ?? null}, ${note ?? ''}, ${completed ?? false})
      on conflict (id) do update set
        lesson_id = excluded.lesson_id,
        due_date = excluded.due_date,
        note = excluded.note,
        completed = excluded.completed,
        updated_at = now()
      where assignments.parent_id = excluded.parent_id
    `
    await audit(sql, parentId, 'assignment.save')
    return json({ ok: true })
  }

  if (request.method === 'DELETE') {
    const id = new URL(request.url).searchParams.get('id')?.trim()
    if (!id) return error('id is required')
    await sql`delete from assignments where id = ${id} and parent_id = ${parentId}`
    await audit(sql, parentId, 'assignment.delete')
    return json({ ok: true })
  }

  return error('Method not allowed', 405)
}
