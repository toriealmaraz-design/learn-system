import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const contentDir = join(root, 'content')
const fix = process.argv.includes('--fix')
const problems = []
const warnings = []

const SLUG = /^[a-z0-9][a-z0-9-]*$/
const KNOWN_FENCES = new Set(['python', 'py', 'javascript', 'js', 'c', 'bash', 'sh', 'shell', 'console', 'json', 'text', 'html', 'css', 'output', 'quiz', 'plaintext', 'markdown', 'jsx', 'ts', 'typescript', 'asm', 'makefile'])
const CALLOUTS = new Set(['note', 'tip', 'warn', 'deep'])

function problem(where, message) {
  problems.push(`${where}: ${message}`)
}

function warn(where, message) {
  warnings.push(`${where}: ${message}`)
}

function readJson(path, where) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    problem(where, `unreadable JSON — ${error.message}`)
    return null
  }
}

function checkLessonFile(path, where) {
  const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
  if (!/^---\n[\s\S]*?\n---\n/.test(text)) {
    problem(where, 'missing frontmatter block')
  } else if (!/^title:\s*\S/m.test(text.split(/\n---\n/)[0])) {
    problem(where, 'frontmatter has no title')
  }
  const lines = text.split('\n')
  let inFence = false
  let fenceInfo = ''
  let fenceBody = []
  let quizzes = 0
  for (const line of lines) {
    const fence = line.match(/^```(.*)$/)
    if (!fence) {
      if (inFence) fenceBody.push(line)
      continue
    }
    if (!inFence) {
      inFence = true
      fenceInfo = fence[1].trim()
      fenceBody = []
      continue
    }
    inFence = false
    const [name, ...flags] = fenceInfo.split(/\s+/).filter(Boolean)
    if (name && !KNOWN_FENCES.has(name)) warn(where, `unknown fence language "${name}"`)
    for (const flag of flags) {
      if (flag !== 'run') problem(where, `unknown fence flag "${flag}"`)
    }
    if (name === 'quiz') {
      quizzes += 1
      try {
        const quiz = JSON.parse(fenceBody.join('\n'))
        if (typeof quiz.question !== 'string' || !quiz.question.trim()) problem(where, 'quiz missing question')
        if (!Array.isArray(quiz.options) || quiz.options.length < 2 || quiz.options.length > 6) problem(where, 'quiz needs 2–6 options')
        if (!Number.isInteger(quiz.answer) || quiz.answer < 0 || quiz.answer >= (quiz.options?.length ?? 0)) problem(where, 'quiz answer index out of range')
        if (quiz.explain !== undefined && typeof quiz.explain !== 'string') problem(where, 'quiz explain must be a string')
      } catch (error) {
        problem(where, `quiz JSON invalid — ${error.message}`)
      }
    }
  }
  if (inFence) problem(where, 'unclosed code fence')
  if (quizzes === 0) problem(where, 'no checkpoint quiz')
  for (const match of text.matchAll(/^:::\s*([a-z]+)/gm)) {
    if (!CALLOUTS.has(match[1])) warn(where, `unknown callout kind "${match[1]}"`)
  }
}

const index = readJson(join(contentDir, 'index.json'), 'content/index.json')
if (!index) {
  console.error('cannot continue without index.json')
  process.exit(1)
}

const categoryIds = new Set(index.categories.map(category => category.id))
const seen = new Set()
if (index.languages.length !== 50) warn('content/index.json', `expected 50 languages, found ${index.languages.length}`)

for (const lang of index.languages) {
  const where = `content/index.json (${lang.id})`
  if (!SLUG.test(lang.id ?? '')) problem(where, 'bad id')
  if (seen.has(lang.id)) problem(where, 'duplicate id')
  seen.add(lang.id)
  if (!lang.name) problem(where, 'missing name')
  if (!lang.tagline) problem(where, 'missing tagline')
  if (!categoryIds.has(lang.category)) problem(where, `unknown category "${lang.category}"`)
  if (!['course', 'outline'].includes(lang.status)) problem(where, `bad status "${lang.status}"`)
  if (!Number.isInteger(lang.year)) problem(where, 'missing year')
  if (!Array.isArray(lang.tags) || !lang.tags.length) problem(where, 'missing tags')

  const courseFile = join(contentDir, lang.id, 'course.json')
  if (!existsSync(courseFile)) {
    problem(where, 'no course.json folder yet')
    continue
  }
  const course = readJson(courseFile, `content/${lang.id}/course.json`)
  if (!course) continue
  const courseWhere = `content/${lang.id}/course.json`
  if (course.id !== lang.id) problem(courseWhere, `id "${course.id}" does not match folder`)
  if (course.status !== lang.status) problem(courseWhere, `status "${course.status}" disagrees with index.json "${lang.status}"`)
  for (const field of ['name', 'tagline', 'blurb', 'level']) {
    if (!course[field]) problem(courseWhere, `missing ${field}`)
  }
  if (!Array.isArray(course.modules) || !course.modules.length) {
    problem(courseWhere, 'no modules')
    continue
  }
  const moduleIds = new Set()
  let total = 0
  for (const module of course.modules) {
    if (!SLUG.test(module.id ?? '')) problem(courseWhere, `bad module id "${module.id}"`)
    if (moduleIds.has(module.id)) problem(courseWhere, `duplicate module id "${module.id}"`)
    moduleIds.add(module.id)
    if (!module.title) problem(courseWhere, `module ${module.id} missing title`)
    if (!module.summary) problem(courseWhere, `module ${module.id} missing summary`)
    if (!Array.isArray(module.lessons) || !module.lessons.length) {
      problem(courseWhere, `module ${module.id} has no lessons`)
      continue
    }
    const lessonIds = new Set()
    for (const lesson of module.lessons) {
      total += 1
      const lessonWhere = `${courseWhere} ${module.id}/${lesson.id}`
      if (!SLUG.test(lesson.id ?? '')) problem(lessonWhere, 'bad lesson id')
      if (lessonIds.has(lesson.id)) problem(lessonWhere, 'duplicate lesson id')
      lessonIds.add(lesson.id)
      if (!lesson.title) problem(lessonWhere, 'missing title')
      if (!Number.isInteger(lesson.minutes) || lesson.minutes < 3 || lesson.minutes > 30) problem(lessonWhere, 'minutes should be an integer from 3 to 30')
      const file = join(contentDir, lang.id, 'lessons', module.id, `${lesson.id}.md`)
      if (lang.status === 'course') {
        if (!existsSync(file)) problem(lessonWhere, 'lesson file missing')
        else checkLessonFile(file, `content/${lang.id}/lessons/${module.id}/${lesson.id}.md`)
      }
    }
  }
  if (lang.lessons !== total) {
    if (fix) {
      lang.lessons = total
    } else {
      warn(where, `index.json says ${lang.lessons} lessons, course.json has ${total} (run with --fix to sync)`)
    }
  }
  const lessonsDir = join(contentDir, lang.id, 'lessons')
  if (existsSync(lessonsDir)) {
    for (const moduleDir of readdirSync(lessonsDir)) {
      const module = course.modules.find(entry => entry.id === moduleDir)
      if (!module) {
        problem(`content/${lang.id}/lessons/${moduleDir}`, 'folder not in course.json')
        continue
      }
      for (const file of readdirSync(join(lessonsDir, moduleDir))) {
        if (!file.endsWith('.md')) continue
        const id = file.slice(0, -3)
        if (!module.lessons.some(entry => entry.id === id)) {
          problem(`content/${lang.id}/lessons/${moduleDir}/${file}`, 'file not in course.json')
        }
      }
    }
  }
}

for (const folder of readdirSync(contentDir)) {
  if (folder.startsWith('_') || folder === 'index.json' || folder === 'STYLE.md') continue
  if (!seen.has(folder)) warn(`content/${folder}`, 'folder not listed in index.json')
}

if (fix) {
  writeFileSync(join(contentDir, 'index.json'), JSON.stringify(index, null, 2).replace(/\n {4}(?=\{ "id")/g, '\n    ') + '\n')
}

for (const line of warnings) console.log(`warn  ${line}`)
for (const line of problems) console.log(`FAIL  ${line}`)
console.log(`\n${problems.length} problems, ${warnings.length} warnings`)
process.exit(problems.length ? 1 : 0)
