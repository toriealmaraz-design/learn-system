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
  const { fullName, username, password, level, subjects, goal } = parsed.data

  const taken = await sql`select 1 from pupil_accounts where username = ${username} limit 1`
  if (taken.length > 0) return error('That username is already taken. Try another one.', 409)

  const id = `pup_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`
  const passwordHash = await hashPassword(password)
  const inserted = await sql`
    insert into pupil_accounts
      (id, class_id, full_name, username, password_hash, status, guardian_consented_at, level, onboarding_subjects, goal)
    values
      (${id}, null, ${fullName}, ${username}, ${passwordHash}, 'pending', now(), ${level}, ${subjects.join(',')}, ${goal})
    on conflict (username) do nothing
    returning id
  `
  if (inserted.length === 0) return error('That username is already taken. Try another one.', 409)

  await audit(sql, null, 'pupil.join.request', { pupilId: id, level })
  return json({ ok: true, requestId: id })
}
