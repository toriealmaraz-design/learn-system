import type { RunResponse } from './js-runner'

/**
 * Client for the Pyodide worker. One worker is kept alive between runs so the engine loads once.
 * A run that exceeds the time limit has its worker terminated (the only reliable way to stop an
 * endless Python loop) and the next run starts a fresh worker.
 */

interface WorkerReply {
  type: 'status' | 'result' | 'error'
  id: number
  status?: 'loading' | 'running'
  results?: { value?: unknown; error?: string }[]
  error?: string
  message?: string
  missingFunction?: boolean
}

type PendingRun = {
  resolve: (response: RunResponse) => void
  timer: number
  onStatus?: (status: 'loading' | 'running') => void
}

const LOAD_LIMIT_MS = 60_000
export const PYTHON_TIME_LIMIT_MS = 5000

let worker: Worker | null = null
let pending: PendingRun | null = null
let nextId = 1

function baseUrl(): string {
  return new URL(import.meta.env.BASE_URL || '/', window.location.origin).href
}

function disposeWorker(): void {
  worker?.terminate()
  worker = null
}

function handleMessage(reply: WorkerReply): void {
  const current = pending
  if (!current) return

  if (reply.type === 'status') {
    if (reply.status === 'running') {
      // Loading finished; from here the learner's code has a short time limit.
      window.clearTimeout(current.timer)
      current.timer = window.setTimeout(() => {
        if (pending !== current) return
        pending = null
        disposeWorker()
        current.resolve({
          error: `Time limit reached: the program ran for more than ${Math.round(PYTHON_TIME_LIMIT_MS / 1000)} seconds. Look for a loop that never ends.`,
        })
      }, PYTHON_TIME_LIMIT_MS)
    }
    current.onStatus?.(reply.status ?? 'loading')
    return
  }

  pending = null
  window.clearTimeout(current.timer)
  if (reply.type === 'error') {
    current.resolve({ error: reply.message ?? 'Python could not run your code.' })
    return
  }
  current.resolve({
    results: reply.results,
    error: reply.error,
    missingFunction: reply.missingFunction,
  })
}

function getWorker(): Worker {
  if (worker) return worker
  worker = new Worker(new URL('./pyodide.worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = (event: MessageEvent<WorkerReply>) => handleMessage(event.data)
  worker.onerror = () => {
    const current = pending
    if (!current) return
    pending = null
    window.clearTimeout(current.timer)
    disposeWorker()
    current.resolve({ error: 'The Python engine could not start on this device.' })
  }
  return worker
}

export function isPythonSupported(): boolean {
  return typeof Worker !== 'undefined' && typeof window !== 'undefined'
}

export function runPython(
  code: string,
  functionName: string,
  tests: { args: unknown[] }[],
  onStatus?: (status: 'loading' | 'running') => void,
): Promise<RunResponse> {
  if (!isPythonSupported()) {
    return Promise.resolve({ error: 'This browser cannot run Python.' })
  }
  return new Promise((resolve) => {
    const id = nextId++
    const timer = window.setTimeout(() => {
      if (pending?.timer !== timer) return
      const current = pending
      pending = null
      disposeWorker()
      current?.resolve({
        error: 'The Python engine took too long to load. Check your internet connection once and try again.',
      })
    }, LOAD_LIMIT_MS)

    pending = { resolve, timer, onStatus }
    getWorker().postMessage({ id, code, functionName, tests, baseUrl: baseUrl() })
  })
}
