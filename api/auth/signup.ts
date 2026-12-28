import { audit } from '../../server/audit'
import { createSession, hitThrottle } from '../../server/auth'
import { databaseMissing, getSql } from '../../server/db'
import { getPasswordPepper } from '../../server/env'
import { checkOrigin, error, getClientIpKey, json, readJson } from '../../server/http'
import { hashPassword, newRecoveryCode, sha256Hex } from '../../server/password'
import { signupSchema } from '../../server/validation'

export const config = { runtime: 'edge' }

const RECOVERY_CODE_COUNT = 8
/** Arbitrary constant key so concurrent first-run requests queue behind each other. */
const BOOTSTRAP_LOCK = 4815162342

/**
 * First-run setup only: creates the single admin account when no parent account exists yet.
 * Once an account exists this endpoint refuses every request, so no browser can create
 * additional accounts or roles. Further children/pupils are managed by the admin.
 */
export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'POST') return error('Method not allowed', 405)

  const sql = getSql()
  if (!sql) return databaseMissing()

  const parsed = signupSchema.safeParse(await readJson(request))
  if (!parsed.success) return error(parsed.error.issues[0]?.message ?? 'Invalid details')

  if (!(await hitThrottle(sql, `signup:${getClientIpKey(request)}`, 10, 15))) {
    return error('Too many attempts. Wait a few minutes and try again.', 429)
  }

  const { email, password } = parsed.data
  const id = `par_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`
  const passwordHash = await hashPassword(password)
  const recoveryCodes = Array.from({ length: RECOVERY_CODE_COUNT }, () => newRecoveryCode())
  const codeHashes = await Promise.all(
    recoveryCodes.map((code) => sha256Hex(`${code}:${getPasswordPepper()}`)),
  )

  const results = (await sql.transaction([
    sql`select pg_advisory_xact_lock(${BOOTSTRAP_LOCK})`,
    sql`
      insert into parent_accounts (id, email, password_hash, role, consent_at, updated_at)
      select ${id}, ${email}, ${passwordHash}, 'admin', now(), now()
      where not exists (select 1 from parent_accounts)
      returning id, created_at
    `,
    ...codeHashes.map(
      (codeHash) => sql`
        insert into recovery_codes (id, parent_id, code_hash)
        select ${`rec_${crypto.randomUUID().slice(0, 12)}`}, ${id}, ${codeHash}
        where exists (select 1 from parent_accounts where id = ${id})
      `,
    ),
  ])) as unknown as unknown[][]

  const inserted = results[1] as { id: string; created_at: string }[]
  if (!inserted?.length) {
    return error('An admin account already exists. Please sign in instead.', 403)
  }

  const session = await createSession(sql, id, request)
  await audit(sql, id, 'auth.bootstrap_admin')
  return json(
    {
      ok: true,
      parent: { id, email, createdAt: inserted[0].created_at },
      recoveryCodes,
    },
    200,
    { 'set-cookie': session.cookie },
  )
}
