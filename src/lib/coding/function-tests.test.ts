import { describe, expect, it } from 'vitest'
import {
  CODING_LEVELS,
  JS_CHALLENGES,
  PYTHON_CHALLENGES,
  codingLevelsForClass,
  type FunctionChallenge,
} from '../../content/coding'
import { evaluateFunctionTests, formatValue, valuesMatch } from './js-runner'
import { buildPythonScript } from './python-script'

const jsSolutions: Record<string, string> = {
  'js-greet': 'function greet(name) { return "Hello, " + name + "!" }',
  'js-add': 'function add(a, b) { return a + b }',
  'js-double':
    'function doubleAll(numbers) { var out = []; for (var i = 0; i < numbers.length; i += 1) { out.push(numbers[i] * 2) } return out }',
  'js-vowels':
    'function countVowels(word) { var count = 0; for (var i = 0; i < word.length; i += 1) { if ("aeiou".indexOf(word[i].toLowerCase()) >= 0) count += 1 } return count }',
  'js-grade': 'function grade(score) { if (score >= 50) { return "Pass" } return "Try again" }',
}

/** Runs learner code the same way the worker does, but inside the test process. */
function runInTest(code: string, challenge: FunctionChallenge) {
  const factory = new Function(
    `${code}\n;return typeof ${challenge.functionName} === 'function' ? ${challenge.functionName} : undefined;`,
  ) as () => ((...args: unknown[]) => unknown) | undefined
  const fn = factory()
  if (!fn) return { missingFunction: true }
  const results = challenge.tests.map((test) => {
    try {
      const value = fn(...test.args)
      return { value: value === undefined ? null : JSON.parse(JSON.stringify(value)) }
    } catch (error) {
      return { error: String(error) }
    }
  })
  return { results }
}

describe('valuesMatch and formatValue', () => {
  it('compares arrays and objects by value', () => {
    expect(valuesMatch([2, 4, 6], [2, 4, 6])).toBe(true)
    expect(valuesMatch([2, 4], [2, 4, 6])).toBe(false)
    expect(valuesMatch({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true)
    expect(valuesMatch(0, false)).toBe(false)
    expect(valuesMatch(undefined, null)).toBe(false)
  })

  it('formats values for the feedback line', () => {
    expect(formatValue('Pass')).toBe('"Pass"')
    expect(formatValue([2, 4])).toBe('[2,4]')
    expect(formatValue(undefined)).toBe('nothing (undefined)')
  })
})

describe('evaluateFunctionTests', () => {
  it('reports each passing and failing test with a helpful detail', () => {
    const challenge = JS_CHALLENGES[1]
    const response = runInTest('function add(a, b) { return a + b - 1 }', challenge)
    const result = evaluateFunctionTests(challenge.functionName, challenge.tests, response)
    expect(result.error).toBeNull()
    expect(result.outcomes.every((outcome) => !outcome.passed)).toBe(true)
    expect(result.outcomes[0].detail).toContain('Expected 7, got 6')
  })

  it('explains a missing function and a syntax error', () => {
    const challenge = JS_CHALLENGES[0]
    const missing = evaluateFunctionTests(challenge.functionName, challenge.tests, {
      missingFunction: true,
    })
    expect(missing.error).toContain('greet')

    const broken = evaluateFunctionTests(challenge.functionName, challenge.tests, {
      error: 'Unexpected token',
    })
    expect(broken.error).toBe('Unexpected token')
    expect(broken.outcomes).toEqual([])
  })

  it('collects an error thrown inside one test without losing the others', () => {
    const challenge = JS_CHALLENGES[1]
    const response = runInTest(
      'function add(a, b) { if (typeof a !== "number") { throw new Error("numbers only") } return a + b }',
      { ...challenge, tests: [{ label: 'bad', args: ['x'], expected: 1 }, ...challenge.tests] },
    )
    const result = evaluateFunctionTests(
      challenge.functionName,
      [{ label: 'bad', args: ['x'], expected: 1 }, ...challenge.tests],
      response,
    )
    expect(result.outcomes[0].passed).toBe(false)
    expect(result.outcomes[0].detail).toContain('numbers only')
    expect(result.outcomes.slice(1).every((outcome) => outcome.passed)).toBe(true)
  })
})

describe('coding challenges', () => {
  for (const challenge of JS_CHALLENGES) {
    it(`can be passed in JavaScript: ${challenge.title}`, () => {
      const code = jsSolutions[challenge.id]
      expect(code).toBeDefined()
      const response = runInTest(code, challenge)
      const result = evaluateFunctionTests(
        challenge.functionName,
        challenge.tests.map((test) => ({
          label: test.label,
          args: test.args as unknown[],
          expected: test.expected as unknown,
        })),
        response,
      )
      expect(result.error).toBeNull()
      expect(result.outcomes.every((outcome) => outcome.passed)).toBe(true)
    })

    it(`starter does not pass yet: ${challenge.title}`, () => {
      const response = runInTest(challenge.starter, challenge)
      const result = evaluateFunctionTests(
        challenge.functionName,
        challenge.tests.map((test) => ({ label: test.label, args: test.args, expected: test.expected })),
        response,
      )
      const allPassed = !result.error && result.outcomes.every((outcome) => outcome.passed)
      expect(allPassed).toBe(false)
    })
  }

  it('gives each class the right levels, five challenges per level', () => {
    expect(codingLevelsForClass('B4').map((level) => level.id)).toEqual(['blocks'])
    expect(codingLevelsForClass('B7').map((level) => level.id)).toEqual(['html', 'js', 'python'])
    for (const level of CODING_LEVELS) {
      expect(level.challenges).toHaveLength(5)
      const ids = level.challenges.map((challenge) => challenge.id)
      expect(new Set(ids).size).toBe(5)
    }
  })

  it('every Python challenge has a function name and tests', () => {
    for (const challenge of PYTHON_CHALLENGES) {
      expect(challenge.functionName).toMatch(/^[a-z_][a-z0-9_]*$/)
      expect(challenge.tests.length).toBeGreaterThanOrEqual(2)
      expect(challenge.starter).toContain(`def ${challenge.functionName}`)
    }
  })
})

describe('buildPythonScript', () => {
  it('embeds the learner code, function name and tests safely', () => {
    const script = buildPythonScript(
      'def add(a, b):\n    return a + b\n',
      'add',
      [{ args: [3, 4] }, { args: ['a"b', 1] }],
    )
    expect(script).toContain('import json')
    expect(script).toContain('def add(a, b):\\n    return a + b\\n')
    expect(script).toContain('_namespace.get("add")')
    expect(script).toContain('json.dumps(_result)')
    // The tests travel as JSON inside a JSON string, so quotes survive.
    expect(script).toContain('[[3,4],[\\"a\\\\\\"b\\",1]]')
  })
})
