import { buildPythonScript } from './python-script'

/**
 * Web worker that runs learner Python with Pyodide.
 * Pyodide is imported lazily from /pyodide/ the first time a learner opens a Python
 * challenge. If the code never finishes, the page terminates this worker.
 */

interface PyodideApi {
  runPythonAsync(code: string): Promise<unknown>
}

interface PyodideModule {
  loadPyodide(options: { indexURL: string }): Promise<PyodideApi>
}

interface WorkerRequest {
  id: number
  code: string
  functionName: string
  tests: { args: unknown[] }[]
  baseUrl: string
}

const scope = self as unknown as {
  postMessage: (message: unknown) => void
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null
}

let pyodidePromise: Promise<PyodideApi> | null = null

function loadPyodideRuntime(baseUrl: string): Promise<PyodideApi> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const moduleUrl = `${baseUrl}pyodide/pyodide.mjs`
      const module = (await import(/* @vite-ignore */ moduleUrl)) as PyodideModule
      return module.loadPyodide({ indexURL: `${baseUrl}pyodide/` })
    })().catch((error: unknown) => {
      pyodidePromise = null
      throw error
    })
  }
  return pyodidePromise
}

scope.onmessage = (event) => {
  const { id, code, functionName, tests, baseUrl } = event.data
  void (async () => {
    try {
      scope.postMessage({ type: 'status', id, status: 'loading' })
      const pyodide = await loadPyodideRuntime(baseUrl)
      scope.postMessage({ type: 'status', id, status: 'running' })
      const script = buildPythonScript(code, functionName, tests)
      const output = await pyodide.runPythonAsync(script)
      const parsed = JSON.parse(String(output)) as {
        results?: { value?: unknown; error?: string }[]
        setupError?: string
        missingFunction?: boolean
      }
      scope.postMessage({
        type: 'result',
        id,
        results: parsed.results,
        error: parsed.setupError,
        missingFunction: parsed.missingFunction,
      })
    } catch (error) {
      scope.postMessage({
        type: 'error',
        id,
        message: error instanceof Error ? error.message : String(error),
      })
    }
  })()
}
