import { audit } from '../../server/audit'
import { createSession } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { getPasswordPepper } from '../../server/env'
import { checkOrigin, error, getClientIpKey, json, readJson } from '../../server/http'
import { hashPassword, newRecoveryCode, sha256Hex } from '../../server/password'
import { signupSchema } from '../../server/validation'

export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return databaseMissing()

  const body = await readJson(request)
  const parsed = signupSchema.safeParse(body)
  if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Invalid details')

  if (!(await createSessionThrottle(sql, getClientIpKey(request)))) {
    return error('Too many accounts created from this connection. Try again later.', 429)
  }

  const { email, password } = parsed.data
  const existingAdmin = await sql`select id from parent_accounts limit 1`
  if (existingAdmin.length > 0) {
    return error('Admin account already exists. Sign in instead. New pupil accounts are created by admin approval.', 403)
  }
  const existing = await sql`select 1 from parent_accounts where email = ${email} limit 1`
  if (existing.length > 0) return error('An account with this email already exists.', 409)

  const passwordHash = await hashPassword(password)
  const parentId = crypto.randomUUID()
  const pepper = getPasswordPepper()
  const codes = Array.from({ length: 8 }, () => newRecoveryCode())
  const codeRows = await Promise.all(
    codes.map(async (code) => ({
      id: crypto.randomUUID(),
      parentId,
      hash: await sha256Hex(`${code}:${pepper}`),
    })),
  )

  await sql.transaction([
    sql`
      insert into parent_accounts (id, email, password_hash, consent_at)
      values (${parentId}, ${email}, ${passwordHash}, now())
    `,
    ...codeRows.map((row) =>
      sql`insert into recovery_codes (id, parent_id, code_hash) values (${row.id}, ${row.parentId}, ${row.hash})`,
    ),
  ])

  const session = await createSession(sql, parentId, request)
  await audit(sql, parentId, 'account.signup')
  return json(
    {
      ok: true,
      parent: { id: parentId, email, createdAt: new Date().toISOString() },
      recoveryCodes: codes,
    },
    201,
    { 'set-cookie': session.cookie },
  )
}

async function createSessionThrottle(sql: NonNullable<ReturnType<typeof getSql>>, ip: string): Promise<boolean> {
  const keyHash = await sha256Hex(`signup:${ip}`)
  const windowStart = new Date(Date.now() - 60 * 60_000).toISOString()
  const rows = await sql`
    insert into auth_throttle (key_hash, attempts, window_start)
    values (${keyHash}, 1, now())
    on conflict (key_hash) do update set
      attempts = case when auth_throttle.window_start < ${windowStart} then 1 else auth_throttle.attempts + 1 end,
      window_start = case when auth_throttle.window_start < ${windowStart} then now() else auth_throttle.window_start end
    returning attempts
  `
  return Number((rows[0] as { attempts: number } | undefined)?.attempts ?? 1) <= 10
}
