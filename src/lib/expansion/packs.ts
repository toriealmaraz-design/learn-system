import { z } from 'zod'
import { lessonSchema, type Lesson } from '../../content/schema'
import { db } from '../db'
export const PACK_BUDGET = 2 * 1024 * 1024
const packSchema = z.object({
  app: z.literal('study-portal-pack'), version: z.literal(1), createdAt: z.string().datetime(),
  lessons: z.array(z.object({ id: z.string(), sha256: z.string().regex(/^[a-f0-9]{64}$/), content: lessonSchema })).min(1).max(100),
})
export async function digest(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')
}
function assertPortable(lesson: Lesson) {
  if (lesson.status !== 'checked') throw new Error('Packs may contain checked lessons only.')
  if (lesson.sections.some(s => s.image || s.audioUrl)) throw new Error('This lesson has media. Text-only packs cannot guarantee offline media playback.')
}
export async function createPack(lessons: Lesson[]) {
  if (!lessons.length || lessons.length > 100 || new Set(lessons.map(l => l.id)).size !== lessons.length) throw new Error('Select 1–100 different lessons.')
  const entries = await Promise.all(lessons.map(async lesson => {
    const content = lessonSchema.parse(lesson); assertPortable(content)
    return { id: content.id, sha256: await digest(JSON.stringify(content)), content }
  }))
  const text = JSON.stringify({ app: 'study-portal-pack', version: 1, createdAt: new Date().toISOString(), lessons: entries })
  if (new TextEncoder().encode(text).byteLength > PACK_BUDGET) throw new Error('Pack exceeds the 2 MB budget. Select fewer lessons.')
  return text
}
export async function checkPack(text: string) {
  if (new TextEncoder().encode(text).byteLength > PACK_BUDGET) throw new Error('Pack exceeds the 2 MB budget.')
  const pack = packSchema.parse(JSON.parse(text))
  if (new Set(pack.lessons.map(l => l.id)).size !== pack.lessons.length) throw new Error('Duplicate lesson IDs.')
  for (const entry of pack.lessons) {
    assertPortable(entry.content)
    if (entry.id !== entry.content.id || await digest(JSON.stringify(entry.content)) !== entry.sha256) throw new Error('Integrity check failed. Download the pack again.')
    const override = await db.statusOverrides.get(entry.id)
    if (override?.status === 'draft') throw new Error('A lesson in this pack has been hidden on this device.')
  }
  return pack
}
export async function installPack(text: string, replace = false) {
  const pack = await checkPack(text)
  const now = new Date().toISOString()
  await db.transaction('rw', db.customLessons, async () => {
    for (const entry of pack.lessons) {
      const existing = await db.customLessons.get(entry.id)
      if (existing && !replace) throw new Error('An existing lesson would be replaced. Confirm replacement first.')
      await db.customLessons.put({ id: entry.id, lesson: entry.content, createdAt: existing?.createdAt ?? now, updatedAt: now })
    }
  })
  return pack.lessons.length
}
