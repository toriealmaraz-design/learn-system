/** Server-only environment access (works in Vercel Edge runtime without Node types). */
declare const process: { env: Record<string, string | undefined> }

export function getDatabaseUrl(): string {
  const direct = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL
  if (direct) return direct
  const { PGHOST, PGUSER, PGPASSWORD, PGDATABASE } = process.env
  if (PGHOST && PGUSER && PGPASSWORD && PGDATABASE) {
    return `postgresql://${encodeURIComponent(PGUSER)}:${encodeURIComponent(PGPASSWORD)}@${PGHOST}/${PGDATABASE}?sslmode=require`
  }
  return ''
}

export function getPasswordPepper(): string {
  return process.env.PASSWORD_PEPPER || ''
}

export function getPepperVersion(): string {
  return process.env.PEPPER_VERSION || 'v1'
}

export function getSyncSecret(): string {
  return process.env.SYNC_SECRET || ''
}

/** Sessions last 30 days by default. */
export const SESSION_DAYS = 30
