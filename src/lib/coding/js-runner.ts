/** Runs learner JavaScript inside a throw-away web worker with a strict time limit. */

export interface RunResponse {
  results?: { value?: unknown; error?: string }[]
  error?: string
  missingFunction?: boolean
}

export interface TestOutcome {
  label: string
  passed: boolean
  detail: string
}

export interface FunctionTest {
  label: string
  args: unknown[]
  expected: unknown
}

function stableStringify(value: unknown): string {
  if (value === undefined) return 'undefined'
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  const record = value as Record<string, unknown>
  const keys = Object.keys(record).sort()
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(',')}}`
}

export function valuesMatch(actual: unknown, expected: unknown): boolean {
  return stableStringify(actual) === stableStringify(expected)
}

export function formatValue(value: unknown): string {
  if (value === undefined) return 'nothing (undefined)'
  if (typeof value === 'string') return `"${value}"`
  return stableStringify(value)
}

/** Turns raw worker output into per-test pass/fail results. */
export function evaluateFunctionTests(
  functionName: string,
  tests: FunctionTest[],
  response: RunResponse,
): { error: string | null; outcomes: TestOutcome[] } {
  if (response.error) return { error: response.error, outcomes: [] }
  if (response.missingFunction) {
    return {
      error: `No function called ${functionName} was found. Check the spelling of the function name.`,
      outcomes: [],
    }
  }
  if (!response.results) {
    return { error: 'The program did not send back any results. Try running it again.', outcomes: [] }
  }

  const outcomes = tests.map((test, index) => {
    const result = response.results?.[index]
    if (!result) return { label: test.label, passed: false, detail: 'This test did not run.' }
    if (result.error) {
      return { label: test.label, passed: false, detail: `Your code gave an error: ${result.error}` }
    }
    const passed = valuesMatch(result.value, test.expected)
    return {
      label: test.label,
      passed,
      detail: passed
        ? `Correct: ${formatValue(result.value)}`
        : `Expected ${formatValue(test.expected)}, got ${formatValue(result.value)}`,
    }
  })

  return { error: null, outcomes }
}

const WORKER_SOURCE = `
self.onmessage = function (event) {
  var data = event.data
  try {
    var factory = new Function(
      data.code + "\\n;return typeof " + data.functionName + " === 'function' ? " + data.functionName + " : undefined;"
    )
    var fn = factory()
    if (typeof fn !== 'function') {
      self.postMessage({ missingFunction: true })
      return
    }
    var results = []
    for (var index = 0; index < data.tests.length; index += 1) {
      try {
        var value = fn.apply(null, data.tests[index].args)
        var json = JSON.stringify(value)
        results.push({ value: json === undefined ? null : JSON.parse(json) })
      } catch (error) {
        results.push({ error: String(error && error.message ? error.message : error) })
      }
    }
    self.postMessage({ results: results })
  } catch (error) {
    self.postMessage({ error: String(error && error.message ? error.message : error) })
  }
}
`

export const JS_TIME_LIMIT_MS = 3000

export function runJavaScript(
  code: string,
  functionName: string,
  tests: { args: unknown[] }[],
  timeoutMs: number = JS_TIME_LIMIT_MS,
): Promise<RunResponse> {
  return new Promise((resolve) => {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
      resolve({ error: 'This browser cannot run JavaScript safely in a worker.' })
      return
    }
    const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }))
    const worker = new Worker(url)
    let settled = false

    const finish = (response: RunResponse) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(url)
      resolve(response)
    }

    const timer = window.setTimeout(() => {
      finish({
        error: `Time limit reached: the program ran for more than ${Math.round(timeoutMs / 1000)} seconds. Look for a loop that never ends.`,
      })
    }, timeoutMs)

    worker.onmessage = (event: MessageEvent<RunResponse>) => finish(event.data)
    worker.onerror = () => finish({ error: 'Your program could not run. Look for a typo in the code.' })
    worker.postMessage({ code, functionName, tests })
  })
}
