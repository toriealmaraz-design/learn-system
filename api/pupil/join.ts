import { audit } from '../../server/audit'
import { hitThrottle } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { checkOrigin, error, getClientIpKey, json, readJson } from '../../server/http'
import { hashPassword } from '../../server/password'
import { pupilJoinSchema } from '../../server/validation'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)
  const sql = getSql()
  if (!sql) return databaseMissing()

  const withinLimit = await hitThrottle(sql, `pupil-join:${getClientIpKey(request)}`, 10, 15)
  if (!withinLimit) return error('Too many attempts. Wait a few minutes and try again.', 429)

  const parsed = pupilJoinSchema.safeParse(await readJson(request))
  if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Check your details')
  const { classCode, fullName, username, password } = parsed.data

  const classes = await sql`
    select id from school_classes where upper(join_code) = ${classCode} limit 1
  `
  const schoolClass = classes[0] as { id: string } | undefined
  if (!schoolClass) return error('We could not find that class code. Check the code and try again.')

  const taken = await sql`select 1 from pupil_accounts where username = ${username} limit 1`
  if (taken.length > 0) return error('That username is already taken. Try another one.', 409)

  const id = `pup_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`
  const passwordHash = await hashPassword(password)
  const inserted = await sql`
    insert into pupil_accounts (id, class_id, full_name, username, password_hash, status, guardian_consented_at)
    values (${id}, ${schoolClass.id}, ${fullName}, ${username}, ${passwordHash}, 'pending', now())
    on conflict (username) do nothing
    returning id
  `
  if (inserted.length === 0) return error('That username is already taken. Try another one.', 409)

  await audit(sql, null, 'pupil.join.request', { pupilId: id, classId: schoolClass.id })
  return json({ ok: true, requestId: id })
}
