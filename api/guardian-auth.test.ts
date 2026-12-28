import { describe, expect, it, vi } from 'vitest'
import type { Sql } from '../server/db'
vi.mock('../server/password', () => ({ sha256Hex: async () => 'hash' }))
import { getSessionParent, requireAdmin } from '../server/auth'
const request = new Request('http://localhost/api/sync', { headers: { cookie: `sp_session=${'x'.repeat(43)}` } })
function sqlFor(role: string) { return (() => Promise.resolve([{ id: 'g', role }])) as unknown as Sql }
describe('Guardian account isolation across existing APIs', () => {
  it('does not resolve guardian sessions for legacy write/sync endpoints', async () => expect(await getSessionParent(sqlFor('guardian'), request)).toBeNull())
  it('allows guardian sessions only where explicitly requested', async () => expect((await getSessionParent(sqlFor('guardian'), request, true))?.parent.id).toBe('g'))
  it('blocks guardians from existing admin endpoints', async () => { const result = await requireAdmin(sqlFor('guardian'), request); expect(result).toBeInstanceOf(Response); expect((result as Response).status).toBe(401) })
  it('preserves existing admin session access', async () => expect((await getSessionParent(sqlFor('admin'), request))?.parent.id).toBe('g'))
})
