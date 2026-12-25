import { databaseMissing, getSql } from '../../server/db'
import { json } from '../../server/http'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') return json({ ok: false, error: 'Method not allowed' }, 405)
  const sql = getSql()
  if (!sql) return databaseMissing()
  const rows = await sql`select id from parent_accounts limit 1`
  return json({ ok: true, hasAdmin: rows.length > 0 })
}
