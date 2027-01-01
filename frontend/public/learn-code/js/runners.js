const registry = new Map()

export function defineRunner(names, runner) {
  for (const name of names) registry.set(name, runner)
}

export function getRunner(name) {
  return registry.get(name)
}

const workerSource = `
const send = (kind, text) => postMessage({ kind, text })
const fmt = value => {
  if (typeof value === 'string') return value
  if (typeof value === 'function') return '[function ' + (value.name || 'anonymous') + ']'
  if (value instanceof Error) return value.name + ': ' + value.message
  if (value === null || typeof value !== 'object') return String(value)
  try { return JSON.stringify(value) } catch { return String(value) }
}
for (const kind of ['log', 'info', 'warn', 'error']) {
  console[kind] = (...args) => send(kind === 'info' ? 'log' : kind, args.map(fmt).join(' '))
}
onmessage = async event => {
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
  try {
    await new AsyncFunction(event.data)()
  } catch (error) {
    send('error', error instanceof Error ? error.name + ': ' + error.message : String(error))
  }
  send('done')
}
`

defineRunner(['javascript', 'js'], {
  label: 'Run',
  run(code, { onLine, onDone }) {
    const url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }))
    const worker = new Worker(url)
    let lines = 0
    let finished = false
    const finish = note => {
      if (finished) return
      finished = true
      worker.terminate()
      URL.revokeObjectURL(url)
      clearTimeout(watchdog)
      if (note) onLine('quiet', note)
      onDone()
    }
    const watchdog = setTimeout(() => finish('stopped after 5 seconds — check for an infinite loop'), 5000)
    worker.onmessage = event => {
      const { kind, text } = event.data
      if (kind === 'done') return finish()
      lines += 1
      if (lines > 300) return finish('output truncated after 300 lines')
      onLine(kind, text)
    }
    worker.onerror = event => {
      onLine('error', event.message || 'script error')
      finish()
    }
    worker.postMessage(code)
  }
})
