/**
 * Validates every lesson JSON file and writes src/content/lessons/manifest.json.
 * Run with `npm run check:content` (also runs before dev and build).
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { manifestEntryFromLesson } from '../src/content/manifest-entry.ts'
import { validateLesson, type LessonManifestEntry } from '../src/content/schema.ts'

const here = fileURLToPath(new URL('.', import.meta.url))
const lessonsDir = resolve(here, '../src/content/lessons')
const manifestPath = join(lessonsDir, 'manifest.json')

let failures = 0
const entries: LessonManifestEntry[] = []
const seenIds = new Map<string, string>()
const seenSlots = new Map<string, string>()

const files = readdirSync(lessonsDir)
  .filter((name) => name.endsWith('.json') && name !== 'manifest.json')
  .sort()

if (files.length === 0) {
  console.error('No lesson files found in src/content/lessons')
  process.exit(1)
}

for (const file of files) {
  const fullPath = join(lessonsDir, file)
  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(fullPath, 'utf8'))
  } catch (error) {
    failures += 1
    console.error(`\n${file}: not valid JSON — ${(error as Error).message}`)
    continue
  }

  const result = validateLesson(parsed)
  if (!result.ok) {
    failures += 1
    console.error(`\n${file}:`)
    for (const issue of result.issues) {
      console.error(`  ${issue.path}: ${issue.message}`)
    }
    continue
  }

  const lesson = result.lesson
  const expectedName = `${lesson.id}.json`
  if (file !== expectedName) {
    failures += 1
    console.error(`\n${file}: file name should match the lesson id (${expectedName})`)
  }
  if (seenIds.has(lesson.id)) {
    failures += 1
    console.error(`\n${file}: duplicate lesson id "${lesson.id}" (also in ${seenIds.get(lesson.id)})`)
  }
  seenIds.set(lesson.id, file)

  const slot = `${lesson.classId}/${lesson.subjectId}/${lesson.order}`
  if (seenSlots.has(slot)) {
    failures += 1
    console.error(
      `\n${file}: order ${lesson.order} in ${slot} is already used by ${seenSlots.get(slot)}`,
    )
  }
  seenSlots.set(slot, file)

  entries.push(manifestEntryFromLesson(lesson, file))
}

if (failures > 0) {
  console.error(`\nContent check failed with ${failures} problem${failures === 1 ? '' : 's'}.`)
  process.exit(1)
}

entries.sort(
  (a, b) =>
    a.classId.localeCompare(b.classId) ||
    a.subjectId.localeCompare(b.subjectId) ||
    a.order - b.order,
)

writeFileSync(manifestPath, `${JSON.stringify(entries, null, 2)}\n`)

const drafts = entries.filter((entry) => entry.status === 'draft').length
console.log(
  `Content check passed: ${entries.length} lessons (${drafts} draft) across ` +
    `${new Set(entries.map((entry) => entry.classId)).size} classes. Manifest written.`,
)
