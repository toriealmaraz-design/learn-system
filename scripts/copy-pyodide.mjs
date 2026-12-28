// Copies the Pyodide runtime that ships in node_modules into public/pyodide so
// the Python challenges can run from our own origin, without a CDN.
// The folder is served lazily: it is never pre-cached by the service worker.
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'node_modules', 'pyodide')
const target = join(root, 'public', 'pyodide')

const files = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
]

if (!existsSync(source)) {
  console.warn('pyodide package not installed yet; skipping runtime copy')
  process.exit(0)
}

mkdirSync(target, { recursive: true })
for (const file of files) {
  const from = join(source, file)
  if (!existsSync(from)) continue
  const to = join(target, file)
  if (existsSync(to) && statSync(to).size === statSync(from).size) continue
  copyFileSync(from, to)
}
console.log('Pyodide runtime ready in public/pyodide')
