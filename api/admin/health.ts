import { requireAdmin } from '../../server/auth'
import { getSql } from '../../server/db'
import { getDatabaseUrl, getPasswordPepper } from '../../server/env'
import { checkOrigin, error, json } from '../../server/http'

export const config = { runtime: 'edge' }

type Check = {
  id: string
  label: string
  ok: boolean
  detail: string
}

export default async function handler(request: Request): Promise<Response> {
  const originError = checkOrigin(request)
  if (originError) return originError
  if (request.method !== 'GET') return error('Method not allowed', 405)

  const sql = getSql()
  const checks: Check[] = []
  const started = Date.now()

  // Database presence
  if (!sql) {
    checks.push({
      id: 'database',
      label: 'Neon database',
      ok: false,
      detail: 'DATABASE_URL is not set. Local learning still works; cloud login, approvals and admin tools need Neon.',
    })
  } else {
    try {
      const rows = await sql`select 1 as ok`
      checks.push({
        id: 'database',
        label: 'Neon database',
        ok: rows.length > 0,
        detail: rows.length > 0 ? 'Connected and responding.' : 'Query returned no rows.',
      })
    } catch (err) {
      checks.push({
        id: 'database',
        label: 'Neon database',
        ok: false,
        detail: err instanceof Error ? err.message : 'Connection failed.',
      })
    }
  }

  // Auth session (admin must be signed in)
  if (sql) {
    const session = await requireAdmin(sql, request)
    if (session instanceof Response) return session
    checks.push({
      id: 'admin_session',
      label: 'Admin session',
      ok: true,
      detail: `Signed in as ${session.parent.email}`,
    })

    // Schema tables
    const expected = [
      'parent_accounts',
      'pupil_accounts',
      'pupil_sessions',
      'school_classes',
      'lms_cohorts',
      'study_assessments',
      'guardian_links',
      'curriculum_drafts',
      'course_sources',
    ]
    try {
      const found = await sql`
        select table_name::text as name
        from information_schema.tables
        where table_schema = 'public'
          and table_name = any(${expected})
      `
      const names = new Set(found.map((r) => String((r as { name?: unknown }).name ?? '')))
      const missing = expected.filter((t) => !names.has(t))
      checks.push({
        id: 'schema',
        label: 'Core schema tables',
        ok: missing.length === 0,
        detail: missing.length === 0
          ? `All ${expected.length} expected tables present.`
          : `Missing: ${missing.join(', ')}. Apply db/schema.sql and migrations.`,
      })
    } catch (err) {
      checks.push({
        id: 'schema',
        label: 'Core schema tables',
        ok: false,
        detail: err instanceof Error ? err.message : 'Could not inspect schema.',
      })
    }

    // Counts snapshot
    try {
      const [pupils, pending, classes, drafts] = await Promise.all([
        sql`select count(*)::int as n from pupil_accounts where status in ('approved','active')`,
        sql`select count(*)::int as n from pupil_accounts where status = 'pending'`,
        sql`select count(*)::int as n from school_classes`,
        sql`select count(*)::int as n from curriculum_drafts`.catch(() => [{ n: 0 }]),
      ])
      checks.push({
        id: 'counts',
        label: 'Live counts',
        ok: true,
        detail: `Approved learners: ${pupils[0]?.n ?? 0}; pending: ${pending[0]?.n ?? 0}; classes: ${classes[0]?.n ?? 0}; curriculum drafts: ${drafts[0]?.n ?? 0}.`,
      })
    } catch (err) {
      checks.push({
        id: 'counts',
        label: 'Live counts',
        ok: false,
        detail: err instanceof Error ? err.message : 'Count query failed.',
      })
    }
  } else {
    checks.push({
      id: 'admin_session',
      label: 'Admin session',
      ok: false,
      detail: 'Cannot verify session without DATABASE_URL.',
    })
  }

  // Environment
  const hasDb = Boolean(getDatabaseUrl())
  const hasPepper = Boolean(getPasswordPepper())
  checks.push({
    id: 'env',
    label: 'Environment',
    ok: hasDb,
    detail: `DATABASE_URL ${hasDb ? 'set' : 'missing'}; PASSWORD_PEPPER ${hasPepper ? 'set' : 'optional, not set'}.`,
  })

  const allOk = checks.every((c) => c.ok)
  return json({
    ok: allOk,
    checkedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    checks,
  })
}
