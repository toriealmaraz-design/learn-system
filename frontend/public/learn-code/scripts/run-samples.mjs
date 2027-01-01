import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const contentDir = join(root, 'content')
const only = process.argv[2]
const failures = []
let ran = 0
let skipped = 0

function* lessonFiles() {
  for (const lang of readdirSync(contentDir, { withFileTypes: true })) {
    if (!lang.isDirectory() || lang.name.startsWith('_')) continue
    if (only && lang.name !== only) continue
    const lessonsDir = join(contentDir, lang.name, 'lessons')
    let modules
    try {
      modules = readdirSync(lessonsDir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const module of modules) {
      if (!module.isDirectory()) continue
      for (const file of readdirSync(join(lessonsDir, module.name))) {
        if (file.endsWith('.md')) yield join(lessonsDir, module.name, file)
      }
    }
  }
}

function extractBlocks(text) {
  const blocks = []
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  let open = null
  let body = []
  for (const line of lines) {
    const fence = line.match(/^```(.*)$/)
    if (!fence) {
      if (open !== null) body.push(line)
      continue
    }
    if (open === null) {
      open = fence[1].trim()
      body = []
    } else {
      blocks.push({ info: open, code: body.join('\n') })
      open = null
    }
  }
  return blocks
}

function runSample(lang, code, workDir, index) {
  if (lang === 'python' || lang === 'py') {
    const file = join(workDir, `sample-${index}.py`)
    writeFileSync(file, code + '\n')
    return spawnSync('python', [file], {
      encoding: 'utf8',
      timeout: 15000,
      env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' }
    })
  }
  const file = join(workDir, `sample-${index}.mjs`)
  writeFileSync(file, code + '\n')
  return spawnSync(process.execPath, [file], { encoding: 'utf8', timeout: 15000 })
}

const workDir = mkdtempSync(join(tmpdir(), 'lcf-samples-'))

for (const path of lessonFiles()) {
  const rel = path.slice(root.length + 1).replaceAll('\\', '/')
  const blocks = extractBlocks(readFileSync(path, 'utf8'))
  blocks.forEach((block, index) => {
    const [lang, ...flags] = block.info.split(/\s+/).filter(Boolean)
    if (!flags.includes('run')) return
    if (!['python', 'py', 'javascript', 'js'].includes(lang)) {
      skipped += 1
      return
    }
    ran += 1
    const result = runSample(lang, block.code, workDir, `${ran}`)
    if (result.error) {
      failures.push({ rel, index, message: result.error.message, code: block.code })
      return
    }
    if (result.status !== 0) {
      failures.push({ rel, index, message: `exit ${result.status}\n${(result.stderr ?? '').slice(0, 500)}`, code: block.code })
      return
    }
    const next = blocks[index + 1]
    if (next && next.info === 'output') {
      const expected = next.code.replace(/\s+$/, '')
      const actual = (result.stdout ?? '').replace(/\r\n/g, '\n').replace(/\s+$/, '')
      if (expected !== actual) {
        failures.push({ rel, index, message: `output mismatch\n--- expected ---\n${expected}\n--- actual ---\n${actual}` })
      }
    }
  })
}

rmSync(workDir, { recursive: true, force: true })

for (const failure of failures) {
  console.log(`FAIL  ${failure.rel} block ${failure.index}\n${failure.message}\n`)
}
console.log(`${ran} runnable samples executed, ${skipped} skipped (no local toolchain), ${failures.length} failures`)
process.exit(failures.length ? 1 : 0)
