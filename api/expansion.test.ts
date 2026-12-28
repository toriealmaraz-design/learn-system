import { beforeEach, describe, expect, it, vi } from 'vitest'
const queue: Record<string, unknown>[][] = []
const queries: { text: string; values: unknown[] }[] = []
vi.mock('../server/db', () => ({ getSql: () => {
  const sql = (strings: TemplateStringsArray, ...values: unknown[]) => { queries.push({ text: strings.join('?'), values }); return Promise.resolve(queue.shift() ?? []) }
  sql.transaction = async (items: Promise<unknown>[]) => Promise.all(items)
  return sql
}, databaseMissing: () => new Response('{}', { status: 503 }) }))
vi.mock('../server/auth', () => ({ requireAdmin: vi.fn(async () => ({ parent: { id: 'admin', role: 'admin' }, tokenHash: 'hash' })), getSessionParent: vi.fn(async () => ({ parent: { id: 'guardian', role: 'guardian' }, tokenHash: 'hash' })) }))
vi.mock('../server/pupil-session', () => ({ getPupilSession: vi.fn(async () => ({ pupil: { id: 'learner', level: 'B4', status: 'approved' }, tokenHash: 'hash' })) }))
vi.mock('../server/password', () => ({ hashPassword: vi.fn(async () => 'hashed') }))
import { getSessionParent, requireAdmin } from '../server/auth'
import { getPupilSession } from '../server/pupil-session'
import guardians from './expansion/guardians'
import tests from './expansion/tests'
import review from './expansion/review'
import certificates from './expansion/certificates'
import progress from './expansion/progress'
const now = new Date().toISOString()
const definition = { title: 'Teacher test', kind: 'term', classId: 'B4', subjectId: 'maths', unitId: '', opensAt: new Date(Date.now() - 60000).toISOString(), closesAt: new Date(Date.now() + 3600000).toISOString(), durationMinutes: 10, questions: [{ id: 'q1', prompt: 'One plus one?', options: ['Two','Three'], answer: 0 }] }
function req(path: string, body?: unknown, method = body ? 'POST' : 'GET', origin?: string) { return new Request(`http://localhost/api/expansion/${path}`, { method, headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(origin ? { origin } : {}) }, body: body ? JSON.stringify(body) : undefined }) }
beforeEach(() => { queue.length = 0; queries.length = 0; vi.clearAllMocks() })
describe('Expansion API boundaries', () => {
  it('rejects cross-origin writes before touching data', async () => { expect((await tests(req('tests', { action: 'start', testId: 't1' }, 'POST', 'https://other.example'))).status).toBe(403); expect(queries).toHaveLength(0) })
  it('requires a signed-in guardian for read-only progress', async () => { vi.mocked(getSessionParent).mockResolvedValueOnce(null); expect((await guardians(req('guardians'))).status).toBe(401) })
  it('limits guardian data to server-linked pupils and safe fields', async () => { queue.push([{ pupil_id: 'linked', nickname: 'Sun', level: 'B4', full_name: 'PRIVATE' }], [], []); const response = await guardians(req('guardians')); const data = await response.json(); expect(data.children).toEqual([{ nickname: 'Sun', classId: 'B4', progress: [], practice: null }]); expect(queries[0].values).toEqual(['guardian']); expect(queries[1].values).toEqual(['linked']) })
  it('blocks guardian link creation without administrator access', async () => { vi.mocked(requireAdmin).mockResolvedValueOnce(new Response('{}', { status: 403 })); expect((await guardians(req('guardians', { email: 'g@example.com', pupilId: 'p', nickname: 'Sun' }))).status).toBe(403) })
  it('cannot overwrite an admin account with a guardian role', async () => { queue.push([{ id: 'p' }], [{ id: 'a', role: 'admin' }]); expect((await guardians(req('guardians', { email: 'g@example.com', pupilId: 'p', nickname: 'Sun' }))).status).toBe(409); expect(queries).toHaveLength(2) })
  it('requires an initial password for a new guardian', async () => { queue.push([{ id: 'p' }], []); expect((await guardians(req('guardians', { email: 'g@example.com', pupilId: 'p', nickname: 'Sun' }))).status).toBe(400) })
  it('requires an approved learner session', async () => { vi.mocked(getPupilSession).mockResolvedValueOnce(null); expect((await tests(req('tests'))).status).toBe(401) })
  it('does not leak assessment answers', async () => { queue.push([{ id: 't1', definition }], []); const data = await (await tests(req('tests'))).json(); expect(data.tests[0].definition.questions[0]).not.toHaveProperty('answer') })
  it('rejects tests assigned to another class', async () => { queue.push([{ definition: { ...definition, classId: 'B7' } }]); expect((await tests(req('tests', { action: 'start', testId: 't1' }))).status).toBe(403) })
  it('rejects attempts outside the scheduled window', async () => { queue.push([{ definition: { ...definition, opensAt: new Date(Date.now() + 600000).toISOString() } }]); expect((await tests(req('tests', { action: 'start', testId: 't1' }))).status).toBe(409) })
  it('enforces one attempt per pupil and test', async () => { queue.push([{ definition }], [], [{ id: 'attempt', started_at: now, submitted_at: now }]); expect((await tests(req('tests', { action: 'start', testId: 't1' }))).status).toBe(409); expect(queries[1].text).toContain('on conflict (test_id,pupil_id) do nothing') })
  it('ignores forged client scores and marks server-held answers', async () => { queue.push([{ definition }], [{ id: 'attempt', started_at: now, submitted_at: null }], [{ id: 'attempt' }]); const data = await (await tests(req('tests', { action: 'submit', testId: 't1', answers: { q1: 1 }, score: 100 }))).json(); expect(data.score).toBe(0); expect(queries[2].values).toContain(0) })
  it('rejects duplicate submissions', async () => { queue.push([{ definition }], [{ id: 'attempt', started_at: now, submitted_at: now }]); expect((await tests(req('tests', { action: 'submit', testId: 't1', answers: { q1: 0 } }))).status).toBe(409) })
  it('rejects expired attempts', async () => { queue.push([{ definition }], [{ id: 'attempt', started_at: new Date(Date.now() - 3600000).toISOString(), submitted_at: null }]); expect((await tests(req('tests', { action: 'submit', testId: 't1', answers: {} }))).status).toBe(409) })
  it('rejects unknown question IDs', async () => { queue.push([{ definition }], [{ id: 'attempt', started_at: now, submitted_at: null }]); expect((await tests(req('tests', { action: 'submit', testId: 't1', answers: { forged: 0 } }))).status).toBe(400) })
  it('does not accept client-supplied teacher review timestamps', async () => { queue.push([{ id: 'attempt' }]); expect((await review(req('review', { attemptId: 'attempt', feedback: 'Checked', reviewedAt: now }))).status).toBe(200); expect(queries[0].text).toContain('reviewed_at=now()'); expect(queries[0].values).toContain('admin') })
  it('rejects certificates without verified review', async () => { queue.push([{ score: 100, submitted_at: now, reviewed_at: null }]); expect((await certificates(req('certificates', { attemptId: 'attempt' }))).status).toBe(409) })
  it('issues a passing teacher-reviewed certificate only once', async () => { queue.push([{ score: 70, submitted_at: now, reviewed_at: now }], []); expect((await certificates(req('certificates', { attemptId: 'attempt' }))).status).toBe(200); expect(queries[1].text).toContain('on conflict (attempt_id) do nothing') })
  it('scopes private certificate reads to the authenticated pupil', async () => { queue.push([]); expect((await certificates(req('certificates'))).status).toBe(200); expect(queries[0].values).toEqual(['learner']) })
  it('does not count forged unchecked lesson IDs as practice progress', async () => { queue.push([]); expect((await progress(req('progress', { completed: ['forged'], mastered: ['forged'] }))).status).toBe(200); expect(queries[0].values[1]).toBe(0); expect(queries[0].values[2]).toBe(0) })
})
