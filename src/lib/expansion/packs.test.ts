import { beforeAll, describe, expect, it } from 'vitest'
import { webcrypto } from 'node:crypto'
import { db } from '../db'
import type { Lesson } from '../../content/schema'
import { checkPack, createPack, installPack, PACK_BUDGET } from './packs'
const lesson: Lesson = { id: 'sample-pack', classId: 'B4', area: 'school', subjectId: 'maths', unit: { id: 'number', title: 'Number' }, order: 1, title: 'Numbers', objective: 'Count', curriculumRef: '', status: 'checked', estimatedMinutes: 2, sections: [{ id: 's1', heading: 'Count', text: 'One plus one is two.' }], exercises: [{ id: 'q1', sectionId: 's1', type: 'true_false', prompt: 'One plus one is two.', answer: true, explanation: 'Two.' }] }
beforeAll(() => { Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true }) })
describe('Offline packs', () => {
  it('round trips validated checked content with SHA-256 integrity', async () => expect((await checkPack(await createPack([lesson]))).lessons[0].content).toEqual(lesson))
  it('rejects draft lessons', async () => await expect(createPack([{ ...lesson, status: 'draft' }])).rejects.toThrow('checked'))
  it('rejects media it cannot make portable', async () => await expect(createPack([{ ...lesson, sections: [{ ...lesson.sections[0], audioUrl: '/audio.mp3' }] }])).rejects.toThrow('media'))
  it('rejects empty and duplicate packs', async () => { await expect(createPack([])).rejects.toThrow('Select'); await expect(createPack([lesson, lesson])).rejects.toThrow('Select') })
  it('rejects oversized downloads and uploads', async () => { await expect(createPack([{ ...lesson, sections: [{ ...lesson.sections[0], text: 'a'.repeat(PACK_BUDGET) }] }])).rejects.toThrow('budget'); await expect(checkPack('a'.repeat(PACK_BUDGET + 1))).rejects.toThrow('budget') })
  it('detects tampering before installing any lesson', async () => { const pack = JSON.parse(await createPack([lesson])); pack.lessons[0].content.title = 'Tampered'; await expect(installPack(JSON.stringify(pack))).rejects.toThrow('Integrity'); expect(await db.customLessons.count()).toBe(0) })
  it('rejects manifest IDs that differ from lesson IDs', async () => { const pack = JSON.parse(await createPack([lesson])); pack.lessons[0].id = 'other'; await expect(checkPack(JSON.stringify(pack))).rejects.toThrow('Integrity') })
  it('does not re-enable locally hidden lessons', async () => { await db.statusOverrides.put({ id: lesson.id, status: 'draft' }); await expect(installPack(await createPack([lesson]))).rejects.toThrow('hidden') })
  it('stores a checked lesson for offline playback', async () => { expect(await installPack(await createPack([lesson]))).toBe(1); expect((await db.customLessons.get(lesson.id))?.lesson).toEqual(lesson) })
  it('requires explicit replacement consent', async () => { const text = await createPack([lesson]); await installPack(text); await expect(installPack(text)).rejects.toThrow('Confirm'); expect(await installPack(text, true)).toBe(1) })
  it('rolls back the entire pack if a later lesson conflicts', async () => { await installPack(await createPack([lesson])); const next = { ...lesson, id: 'new-lesson' }; await expect(installPack(await createPack([next, lesson]))).rejects.toThrow('Confirm'); expect(await db.customLessons.get(next.id)).toBeUndefined() })
})
