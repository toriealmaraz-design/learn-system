/** HttpOnly sessions for approved pupil accounts, separate from parent/admin sessions. */
import type { Sql } from './db'
import { newSessionToken, sha256Hex } from './password'

const PUPIL_COOKIE = 'sp_pupil'
const PUPIL_SESSION_DAYS = 30
const PUPIL_SESSION_SECONDS = PUPIL_SESSION_DAYS * 24 * 60 * 60

export interface PupilSessionRow {
  id: string
  username: string
  full_name: string
  status: string
  class_id: string | null
  level: string | null
  onboarding_subjects: string | null
  goal: string | null
  approved_at: string | null
  last_login_at: string | null
}

export function pupilSessionCookie(token: string, request: Request): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `${PUPIL_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${PUPIL_SESSION_SECONDS}${secure}`
}

export function clearPupilSessionCookie(request: Request): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `${PUPIL_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
}

export function readPupilToken(request: Request): string | null {
  const cookie = request.headers.get('cookie') || ''
  for (const part of cookie.split(';')) {
    const [name, ...rest] = part.trim().split('=')
    if (name === PUPIL_COOKIE) {
      const value = rest.join('=')
      return value && /^[A-Za-z0-9_-]{32,128}$/.test(value) ? value : null
    }
  }
  return null
}

export async function createPupilSession(
  sql: Sql,
  pupilId: string,
  request: Request,
): Promise<{ token: string; cookie: string }> {
  const token = newSessionToken()
  const tokenHash = await sha256Hex(token)
  const expiresAt = new Date(Date.now() + PUPIL_SESSION_SECONDS * 1000).toISOString()
  await sql`
    insert into pupil_sessions (token_hash, pupil_id, expires_at)
    values (${tokenHash}, ${pupilId}, ${expiresAt})
  `
  // Keep at most 10 active sessions per pupil (one per device/browser).
  await sql`
    delete from pupil_sessions
    where pupil_id = ${pupilId}
      and token_hash not in (
        select token_hash from pupil_sessions
        where pupil_id = ${pupilId}
        order by created_at desc
        limit 10
      )
  `
  void sql`delete from pupil_sessions where expires_at <= now()`.catch(() => {})
  return { token, cookie: pupilSessionCookie(token, request) }
}

export async function getPupilSession(
  sql: Sql,
  request: Request,
): Promise<{ pupil: PupilSessionRow; tokenHash: string } | null> {
  const token = readPupilToken(request)
  if (!token) return null
  const tokenHash = await sha256Hex(token)
  const rows = await sql`
    select p.id, p.username, p.full_name, p.status, p.class_id, p.level,
           p.onboarding_subjects, p.goal, p.approved_at, p.last_login_at
    from pupil_sessions s
    join pupil_accounts p on p.id = s.pupil_id
    where s.token_hash = ${tokenHash} and s.expires_at > now()
    limit 1
  `
  const pupil = rows[0] as unknown as PupilSessionRow | undefined
  return pupil ? { pupil, tokenHash } : null
}

export async function deletePupilSession(sql: Sql, request: Request): Promise<void> {
  const token = readPupilToken(request)
  if (!token) return
  const tokenHash = await sha256Hex(token)
  await sql`delete from pupil_sessions where token_hash = ${tokenHash}`
}

export function pupilPublicData(pupil: PupilSessionRow) {
  return {
    id: pupil.id,
    username: pupil.username,
    fullName: pupil.full_name,
    status: pupil.status,
    classId: pupil.class_id,
    level: pupil.level ?? 'B4',
    subjects: pupil.onboarding_subjects ? String(pupil.onboarding_subjects).split(',').filter(Boolean) : [],
    goal: pupil.goal ?? '',
    approvedAt: pupil.approved_at,
    lastLoginAt: pupil.last_login_at,
  }
}
