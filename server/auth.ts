import { SESSION_DAYS } from './env'
import { readSessionToken, sessionCookie } from './http'
import { newSessionToken, sha256Hex } from './password'
import type { Sql } from './db'

export interface ParentRow {
  id: string
  email: string
  password_hash: string
  role: 'admin' | 'guardian'
  failed_logins: number
  locked_until: string | null
  created_at: string
  last_login_at: string | null
}

export interface SessionResult {
  token: string
  cookie: string
  expiresAt: string
}

export async function createSession(sql: Sql, parentId: string, request: Request): Promise<SessionResult> {
  const token = newSessionToken()
  const tokenHash = await sha256Hex(token)
  const maxAge = SESSION_DAYS * 24 * 60 * 60
  const expiresAt = new Date(Date.now() + maxAge * 1000).toISOString()

  await sql`
    insert into parent_sessions (token_hash, parent_id, expires_at)
    values (${tokenHash}, ${parentId}, ${expiresAt})
  `
  // Keep at most 10 active sessions per parent (one per device/browser).
  await sql`
    delete from parent_sessions
    where parent_id = ${parentId}
      and token_hash not in (
        select token_hash from parent_sessions
        where parent_id = ${parentId}
        order by created_at desc
        limit 10
      )
  `
  // Opportunistic cleanup of expired sessions/throttle rows (best effort).
  void sql`delete from parent_sessions where expires_at <= now()`.catch(() => {})
  void sql`delete from auth_throttle where window_start < now() - interval '7 days'`.catch(() => {})
  return { token, cookie: sessionCookie(token, request, maxAge), expiresAt }
}

export async function getSessionParent(
  sql: Sql,
  request: Request,
  allowGuardian = false,
): Promise<{ parent: ParentRow; tokenHash: string } | null> {
  const token = readSessionToken(request)
  if (!token) return null
  const tokenHash = await sha256Hex(token)
  const rows = await sql`
    select p.id, p.email, coalesce(p.role, 'admin') as role, p.password_hash, p.failed_logins, p.locked_until,
           p.created_at, p.last_login_at
    from parent_sessions s
    join parent_accounts p on p.id = s.parent_id
    where s.token_hash = ${tokenHash} and s.expires_at > now()
    limit 1
  `
  const parent = rows[0] as unknown as ParentRow | undefined
  return parent && (parent.role === 'admin' || (allowGuardian && parent.role === 'guardian')) ? { parent, tokenHash } : null
}

export async function requireAdmin(
  sql: Sql,
  request: Request,
): Promise<{ parent: ParentRow; tokenHash: string } | Response> {
  const session = await getSessionParent(sql, request)
  if (!session) {
    return new Response(JSON.stringify({ ok: false, error: 'Sign in required' }), {
      status: 401,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    })
  }
  if (session.parent.role !== 'admin') {
    return new Response(JSON.stringify({ ok: false, error: 'Admin access required' }), {
      status: 403,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    })
  }
  return session
}

/** DB-backed throttle so rate limits work across serverless invocations. */
export async function hitThrottle(
  sql: Sql,
  key: string,
  maxAttempts: number,
  windowMinutes: number,
): Promise<boolean> {
  const now = Date.now()
  const windowStart = new Date(now - windowMinutes * 60_000).toISOString()
  const keyHash = await sha256Hex(key)
  const rows = await sql`
    insert into auth_throttle (key_hash, attempts, window_start)
    values (${keyHash}, 1, ${new Date(now).toISOString()})
    on conflict (key_hash) do update set
      attempts = case
        when auth_throttle.window_start < ${windowStart} then 1
        else auth_throttle.attempts + 1
      end,
      window_start = case
        when auth_throttle.window_start < ${windowStart} then ${new Date(now).toISOString()}
        else auth_throttle.window_start
      end
    returning attempts
  `
  const attempts = Number((rows[0] as { attempts: number } | undefined)?.attempts ?? 1)
  return attempts <= maxAttempts
}
