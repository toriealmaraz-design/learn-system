import { describe, expect, it, vi, beforeEach } from 'vitest'

const state = { parent: { id: 'p1', role: 'admin' as const }, tokenHash: 't' }
const sqlRows: unknown[] = []

vi.mock('../server/db', () => ({
  getSql: () => {
    const fn = ((..._args: unknown[]) => Promise.resolve(sqlRows)) as ((...args: unknown[]) => Promise<unknown[]>) & { transaction: (q: unknown[]) => Promise<unknown[]> }
    fn.transaction = async (q: unknown[]) => q
    return fn
  },
  databaseMissing: () => new Response(JSON.stringify({ ok: false, error: 'no db' }), { status: 503 }),
}))
vi.mock('../server/auth', () => ({
  requireAdmin: vi.fn(async () => state),
  getSessionParent: vi.fn(async () => state),
  clearSessionsForParent: vi.fn(async () => {}),
  hitThrottle: vi.fn(async () => true),
}))
vi.mock('../server/http', async () => {
  const actual = await vi.importActual<typeof import('../server/http')>('../server/http')
  return { ...actual, checkOrigin: () => null, readJson: async (r: Request) => r.json().catch(() => null) }
})

import { requireAdmin } from '../server/auth'
import cohorts from './lms/cohorts'
import analytics from './lms/analytics'
import events from './lms/events'
import submissions from './lms/submissions'

function req(url: string, method = 'GET', body?: unknown) {
  return new Request(url, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
}

describe('Phase 1 security', () => {
  beforeEach(() => { sqlRows.length = 0; vi.clearAllMocks() })

  it('rejects unauthenticated admin routes', async () => {
    vi.mocked(requireAdmin).mockResolvedValueOnce(new Response(JSON.stringify({ ok:false, error:'Sign in required' }), { status: 401 }))
    const res = await cohorts(req('http://localhost/api/lms/cohorts'))
    expect(res.status).toBe(401)
  })

  it('rejects non-admin role', async () => {
    vi.mocked(requireAdmin).mockResolvedValueOnce(new Response(JSON.stringify({ ok:false, error:'Admin access required' }), { status: 403 }))
    const res = await analytics(req('http://localhost/api/lms/analytics'))
    expect(res.status).toBe(403)
  })

  it('does not allow cross-account learner event (ownership check)', async () => {
    sqlRows.splice(0, sqlRows.length)
    const res = await events(req('http://localhost/api/lms/events', 'POST', { learnerId: 'other-child', eventType: 'x' }))
    expect(res.status).toBe(404)
  })

  it('does not allow cross-account submission (ownership check)', async () => {
    sqlRows.splice(0, sqlRows.length)
    const res = await submissions(req('http://localhost/api/lms/submissions', 'POST', { learnerId: 'other-child', lessonId: 'l1', note: 'hi' }))
    expect(res.status).toBe(404)
  })
})
