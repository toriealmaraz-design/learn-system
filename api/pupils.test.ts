import { beforeEach, describe, expect, it, vi } from 'vitest'

const state: { session: unknown } = { session: { parent: { id: 'p1', role: 'admin' }, tokenHash: 't' } }
const queue: unknown[][] = []
const queries: unknown[][] = []

vi.mock('../server/db', () => ({
  getSql: () => {
    const fn = ((_strings: TemplateStringsArray, ...values: unknown[]) => {
      queries.push(values)
      return Promise.resolve(queue.shift() ?? [])
    }) as ((...args: unknown[]) => Promise<unknown[]>) & { transaction: (q: unknown[]) => Promise<unknown[]> }
    fn.transaction = async (q: unknown[]) => q
    return fn
  },
  databaseMissing: () => new Response(JSON.stringify({ ok: false, error: 'no db' }), { status: 503 }),
}))
vi.mock('../server/auth', () => ({
  requireAdmin: vi.fn(async () => state.session),
  hitThrottle: vi.fn(async () => true),
}))
vi.mock('../server/audit', () => ({ audit: vi.fn(async () => {}) }))
vi.mock('../server/password', () => ({ hashPassword: vi.fn(async () => 'hashed-password') }))

import { hitThrottle, requireAdmin } from '../server/auth'
import adminClasses from './admin/classes'
import adminPupils from './admin/pupils'
import pupilJoin from './pupil/join'
import pupilLookup from './pupil/lookup'

function post(url: string, body: unknown) {
  return new Request(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
}

const validJoin = {
  classCode: 'b4-k7m2',
  fullName: 'Ama Mensah',
  username: 'Ama.M',
  password: 'secret123',
  guardianConsent: true,
}

describe('Pupil join and approval', () => {
  beforeEach(() => {
    queue.length = 0
    queries.length = 0
    state.session = { parent: { id: 'p1', role: 'admin' }, tokenHash: 't' }
    vi.clearAllMocks()
    vi.mocked(hitThrottle).mockResolvedValue(true)
  })

  it('rejects unauthenticated admin pupil routes', async () => {
    vi.mocked(requireAdmin).mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: false, error: 'Sign in required' }), { status: 401 }),
    )
    const res = await adminPupils(new Request('http://localhost/api/admin/pupils'))
    expect(res.status).toBe(401)
  })

  it('rejects unauthenticated admin class routes', async () => {
    vi.mocked(requireAdmin).mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: false, error: 'Sign in required' }), { status: 401 }),
    )
    const res = await adminClasses(post('http://localhost/api/admin/classes', { name: 'Basic 4 Blue', level: 'B4' }))
    expect(res.status).toBe(401)
  })

  it('lists pending and approved learners for the admin', async () => {
    queue.push(
      [{
        id: 'pup1',
        full_name: 'Ama Mensah',
        username: 'ama.m',
        class_id: 'cls1',
        class_name: 'Basic 4 Blue',
        class_level: 'B4',
        guardian_consented_at: '2026-12-26T10:00:00Z',
        created_at: '2026-12-26T10:00:00Z',
      }],
      [],
    )
    const res = await adminPupils(new Request('http://localhost/api/admin/pupils'))
    const body = (await res.json()) as { pending: Record<string, unknown>[]; approved: unknown[] }
    expect(res.status).toBe(200)
    expect(body.pending).toEqual([
      expect.objectContaining({ id: 'pup1', fullName: 'Ama Mensah', classLevel: 'B4', guardianConsented: true }),
    ])
    expect(body.approved).toEqual([])
  })

  it('approves a consented pending learner', async () => {
    queue.push([{ id: 'pup1', status: 'pending', guardian_consented_at: '2026-12-26T10:00:00Z' }])
    const res = await adminPupils(post('http://localhost/api/admin/pupils', { id: 'pup1', action: 'approve' }))
    expect(res.status).toBe(200)
  })

  it('refuses approval while guardian consent is missing', async () => {
    queue.push([{ id: 'pup1', status: 'pending', guardian_consented_at: null }])
    const res = await adminPupils(post('http://localhost/api/admin/pupils', { id: 'pup1', action: 'approve' }))
    expect(res.status).toBe(400)
    expect(((await res.json()) as { error: string }).error).toMatch(/consent/i)
  })

  it('returns 404 for a request outside the admin classes', async () => {
    queue.push([])
    const res = await adminPupils(post('http://localhost/api/admin/pupils', { id: 'other', action: 'approve' }))
    expect(res.status).toBe(404)
  })

  it('returns 409 when the request was already handled', async () => {
    queue.push([{ id: 'pup1', status: 'approved', guardian_consented_at: '2026-12-26T10:00:00Z' }])
    const res = await adminPupils(post('http://localhost/api/admin/pupils', { id: 'pup1', action: 'approve' }))
    expect(res.status).toBe(409)
  })

  it('declines a pending learner', async () => {
    queue.push([{ id: 'pup2', status: 'pending', guardian_consented_at: null }])
    const res = await adminPupils(post('http://localhost/api/admin/pupils', { id: 'pup2', action: 'decline' }))
    expect(res.status).toBe(200)
  })

  it('requires guardian consent in join requests', async () => {
    const res = await pupilJoin(post('http://localhost/api/pupil/join', { ...validJoin, guardianConsent: false }))
    expect(res.status).toBe(400)
    expect(queue.length).toBe(0)
  })

  it('rejects join requests for unknown class codes', async () => {
    queue.push([])
    const res = await pupilJoin(post('http://localhost/api/pupil/join', validJoin))
    expect(res.status).toBe(400)
    expect(((await res.json()) as { error: string }).error).toMatch(/class code/i)
  })

  it('rejects join requests for taken usernames', async () => {
    queue.push([{ id: 'cls1' }], [{ '?column?': 1 }])
    const res = await pupilJoin(post('http://localhost/api/pupil/join', validJoin))
    expect(res.status).toBe(409)
  })

  it('stores a normalized pending learner request', async () => {
    queue.push([{ id: 'cls1' }], [], [{ id: 'pup_new' }])
    const res = await pupilJoin(post('http://localhost/api/pupil/join', validJoin))
    const body = (await res.json()) as { ok: boolean; requestId: string }
    expect(res.status).toBe(200)
    expect(body.requestId).toMatch(/^pup_/)
    expect(queries.some((values) => values.includes('ama.m'))).toBe(true)
  })

  it('throttles repeated join attempts', async () => {
    vi.mocked(hitThrottle).mockResolvedValueOnce(false)
    const res = await pupilJoin(post('http://localhost/api/pupil/join', validJoin))
    expect(res.status).toBe(429)
  })

  it('looks up a class by join code', async () => {
    queue.push([{ class_name: 'Basic 4 Blue', class_level: 'B4' }])
    const res = await pupilLookup(new Request('http://localhost/api/pupil/lookup?code=b4-k7m2'))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, className: 'Basic 4 Blue', level: 'B4' })
  })

  it('rejects unknown class codes on lookup', async () => {
    queue.push([])
    const res = await pupilLookup(new Request('http://localhost/api/pupil/lookup?code=B4-ZZZZ'))
    expect(res.status).toBe(404)
  })

  it('rejects invalid levels when creating a class', async () => {
    const res = await adminClasses(post('http://localhost/api/admin/classes', { name: 'Basic 4 Blue', level: 'B99' }))
    expect(res.status).toBe(400)
  })

  it('creates a class with a generated join code', async () => {
    queue.push([{ id: 'cls_new' }], [])
    const res = await adminClasses(post('http://localhost/api/admin/classes', { name: 'Basic 4 Blue', level: 'B4' }))
    const body = (await res.json()) as { id: string; joinCode: string; classes: unknown[] }
    expect(res.status).toBe(200)
    expect(body.id).toMatch(/^cls_/)
    expect(body.joinCode).toMatch(/^B4-[A-Z0-9]{4}$/)
    expect(body.classes).toEqual([])
  })
})
