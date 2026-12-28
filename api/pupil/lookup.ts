import { hitThrottle } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { error, getClientIpKey, json } from '../../server/http'
import { pupilClassCodeSchema } from '../../server/validation'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') return error('Method not allowed', 405)
  const sql = getSql()
  if (!sql) return databaseMissing()

  const parsed = pupilClassCodeSchema.safeParse(new URL(request.url).searchParams.get('code') ?? '')
  if (!parsed.success) return error('Enter the class code your teacher gave you.')

  const withinLimit = await hitThrottle(sql, `pupil-lookup:${getClientIpKey(request)}`, 60, 10)
  if (!withinLimit) return error('Too many tries. Wait a few minutes and try again.', 429)

  const rows = await sql`
    select c.name as class_name, c.level as class_level
    from school_classes c
    where upper(c.join_code) = ${parsed.data}
    limit 1
  `
  const schoolClass = rows[0] as { class_name: string; class_level: string } | undefined
  if (!schoolClass) return error('We could not find that class code. Check the code and try again.', 404)

  return json({ ok: true, className: schoolClass.class_name, level: schoolClass.class_level })
}
