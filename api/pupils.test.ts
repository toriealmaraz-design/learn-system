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
vi.mock('../server/password', () => ({
  hashPassword: vi.fn(async () => 'hashed-password'),
  verifyPassword: vi.fn(async () => true),
  newSessionToken: vi.fn(() => 'a'.repeat(43)),
  sha256Hex: vi.fn(async () => 'hashed-token'),
}))

import { hitThrottle, requireAdmin } from '../server/auth'
import adminClasses from './admin/classes'
import adminPupils from './admin/pupils'
import pupilJoin from './pupil/join'
import pupilLookup from './pupil/lookup'
import pupilSignin from './pupil/signin'
import pupilMe from './pupil/me'
import pupilSignout from './pupil/signout'
import pupilStatus from './pupil/status'

function post(url: string, body: unknown) {
  return new Request(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
}

const validJoin = {
  fullName: 'Ama Mensah',
  username: 'Ama.M',
  password: 'secret123',
  guardianConsent: true,
  level: 'B4',
  subjects: ['Maths', 'English'],
  goal: 'practice',
}

describe('Pupil self-registration and admin approval (no class codes)', () => {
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

  it('lists pending and approved learners with their onboarding answers', async () => {
    queue.push(
      [{
        id: 'pup1',
        full_name: 'Ama Mensah',
        username: 'ama.m',
        class_id: null,
        class_name: null,
        class_level: 'B4',
        level: 'B4',
        onboarding_subjects: 'Maths,English',
        goal: 'practice',
        guardian_consented_at: '2026-12-26T10:00:00Z',
        created_at: '2026-12-26T10:00:00Z',
      }],
      [],
    )
    const res = await adminPupils(new Request('http://localhost/api/admin/pupils'))
    const body = (await res.json()) as { pending: Record<string, unknown>[]; approved: unknown[] }
    expect(res.status).toBe(200)
    expect(body.pending).toEqual([
      expect.objectContaining({
        id: 'pup1',
        fullName: 'Ama Mensah',
        classLevel: 'B4',
        subjects: ['Maths', 'English'],
        goal: 'practice',
        guardianConsented: true,
      }),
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

  it('rejects join requests for taken usernames', async () => {
    queue.push([{ '?column?': 1 }])
    const res = await pupilJoin(post('http://localhost/api/pupil/join', validJoin))
    expect(res.status).toBe(409)
  })

  it('stores a normalized pending learner request without any class code', async () => {
    queue.push([], [{ id: 'pup_new' }])
    const res = await pupilJoin(post('http://localhost/api/pupil/join', validJoin))
    const body = (await res.json()) as { ok: boolean; requestId: string }
    expect(res.status).toBe(200)
    expect(body.requestId).toMatch(/^pup_/)
    expect(queries.some((values) => values.includes('ama.m'))).toBe(true)
    expect(queries.some((values) => values.includes('Maths,English'))).toBe(true)
  })

  it('throttles repeated join attempts', async () => {
    vi.mocked(hitThrottle).mockResolvedValueOnce(false)
    const res = await pupilJoin(post('http://localhost/api/pupil/join', validJoin))
    expect(res.status).toBe(429)
  })

  it('looks up a class by join code (legacy admin tool)', async () => {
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

describe('Persistent pupil sessions and approval status', () => {
  beforeEach(() => {
    queue.length = 0
    queries.length = 0
    vi.clearAllMocks()
    vi.mocked(hitThrottle).mockResolvedValue(true)
  })

  it('creates an HttpOnly pupil session on approved sign-in', async () => {
    queue.push(
      [{
        id: 'pup1',
        username: 'ama.m',
        full_name: 'Ama Mensah',
        password_hash: 'hashed-password',
        status: 'approved',
        class_id: null,
        level: 'B4',
        onboarding_subjects: 'Maths',
        goal: 'practice',
      }],
      [], // last_login_at
      [], // insert into pupil_sessions
      [], // prune sessions
    )
    const res = await pupilSignin(post('http://localhost/api/pupil/signin', { username: 'ama.m', password: 'secret123' }))
    expect(res.status).toBe(200)
    const body = (await res.json()) as { ok: boolean; pupil: Record<string, unknown> }
    expect(body.pupil).toMatchObject({ id: 'pup1', status: 'approved', level: 'B4', subjects: ['Maths'] })
    expect(res.headers.get('set-cookie')).toMatch(/sp_pupil=.+; Path=\/; HttpOnly; SameSite=Lax/)
  })

  it('refuses sign-in while a pupil account is pending approval', async () => {
    queue.push([{
      id: 'pup2',
      username: 'kofi',
      full_name: 'Kofi',
      password_hash: 'hashed-password',
      status: 'pending',
      class_id: null,
      level: 'B4',
      onboarding_subjects: '',
      goal: '',
    }])
    const res = await pupilSignin(post('http://localhost/api/pupil/signin', { username: 'kofi', password: 'secret123' }))
    expect(res.status).toBe(401)
    expect(((await res.json()) as { error: string }).error).toMatch(/approval/i)
  })

  it('returns 401 from /api/pupil/me without a pupil session cookie', async () => {
    const res = await pupilMe(new Request('http://localhost/api/pupil/me'))
    expect(res.status).toBe(401)
  })

  it('returns the approved pupil from /api/pupil/me with a valid cookie', async () => {
    queue.push([{
      id: 'pup1',
      username: 'ama.m',
      full_name: 'Ama Mensah',
      status: 'approved',
      class_id: null,
      level: 'B7',
      onboarding_subjects: 'Maths,English',
      goal: 'practice',
      approved_at: '2026-12-27T10:00:00Z',
      last_login_at: null,
    }], [])
    const req = new Request('http://localhost/api/pupil/me', { headers: { cookie: `sp_pupil=${'a'.repeat(43)}` } })
    const res = await pupilMe(req)
    expect(res.status).toBe(200)
    const body = (await res.json()) as { pupil: Record<string, unknown> }
    expect(body.pupil).toMatchObject({ id: 'pup1', level: 'B7', subjects: ['Maths', 'English'] })
  })

  it('clears the pupil session on signout', async () => {
    queue.push([])
    const res = await pupilSignout(new Request('http://localhost/api/pupil/signout', {
      method: 'POST',
      headers: { cookie: `sp_pupil=${'a'.repeat(43)}` },
    }))
    expect(res.status).toBe(200)
    expect(res.headers.get('set-cookie')).toMatch(/sp_pupil=; .*Max-Age=0/)
  })

  it('reports pending and approved request status to the waiting screen', async () => {
    queue.push([{ status: 'pending', approved_at: null }])
    const pendingRes = await pupilStatus(new Request('http://localhost/api/pupil/status?requestId=pup_abc123'))
    expect(pendingRes.status).toBe(200)
    expect(await pendingRes.json()).toEqual({ ok: true, status: 'pending', approvedAt: null })

    queue.push([{ status: 'approved', approved_at: '2026-12-27T10:00:00Z' }])
    const approvedRes = await pupilStatus(new Request('http://localhost/api/pupil/status?requestId=pup_abc123'))
    expect(await approvedRes.json()).toEqual({ ok: true, status: 'approved', approvedAt: '2026-12-27T10:00:00Z' })
  })

  it('rejects invalid request ids on status checks', async () => {
    const res = await pupilStatus(new Request('http://localhost/api/pupil/status?requestId=not-a-pupil'))
    expect(res.status).toBe(404)
  })

  it('includes declined learners in the admin list', async () => {
    queue.push([], [], [{
      id: 'pup3',
      full_name: 'Kofi',
      username: 'kofi',
      class_id: null,
      class_name: null,
      class_level: 'B4',
      level: 'B4',
      onboarding_subjects: 'Science',
      goal: 'explore',
      created_at: '2026-12-27T09:00:00Z',
    }])
    const res = await adminPupils(new Request('http://localhost/api/admin/pupils'))
    const body = (await res.json()) as { declined: Record<string, unknown>[] }
    expect(res.status).toBe(200)
    expect(body.declined).toEqual([expect.objectContaining({ id: 'pup3', subjects: ['Science'], goal: 'explore' })])
  })

  it('lets an admin optionally assign a level and class to an approved learner', async () => {
    queue.push(
      [{ id: 'cls1' }], // class ownership
      [{ id: 'pup1', level: 'B7', class_id: 'cls1' }], // update
    )
    const res = await adminPupils(post('http://localhost/api/admin/pupils', {
      id: 'pup1',
      action: 'assign',
      level: 'B7',
      classId: 'cls1',
    }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, level: 'B7', classId: 'cls1' })
  })

  it('rejects an invalid level when assigning a learner', async () => {
    const res = await adminPupils(post('http://localhost/api/admin/pupils', {
      id: 'pup1',
      action: 'assign',
      level: 'B99',
    }))
    expect(res.status).toBe(400)
    expect(queue.length).toBe(0)
  })

  it('rejects assigning a class owned by another admin', async () => {
    queue.push([])
    const res = await adminPupils(post('http://localhost/api/admin/pupils', {
      id: 'pup1',
      action: 'assign',
      classId: 'cls_other',
    }))
    expect(res.status).toBe(404)
  })
})
