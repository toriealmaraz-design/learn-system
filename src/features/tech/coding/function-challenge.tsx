import { useId, useState } from 'react'
import type { FunctionChallenge } from '../../../content/coding'
import { Button } from '../../../components/button'
import { Icon } from '../../../components/icon'
import {
  evaluateFunctionTests,
  runJavaScript,
  type RunResponse,
  type TestOutcome,
} from '../../../lib/coding/js-runner'
import { runPython } from '../../../lib/coding/python-runner'

type FunctionChallengeProps = {
  challenge: FunctionChallenge
  language: 'js' | 'python'
  savedCode?: string
  onPassed: (code: string) => Promise<void> | void
  onDraft: (code: string) => Promise<void> | void
}

export function FunctionChallenge({
  challenge,
  language,
  savedCode,
  onPassed,
  onDraft,
}: FunctionChallengeProps) {
  const [code, setCode] = useState(savedCode && savedCode.trim() ? savedCode : challenge.starter)
  const [outcomes, setOutcomes] = useState<TestOutcome[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState<'loading' | 'running' | null>(null)
  const [showHint, setShowHint] = useState(false)
  const editorId = useId()

  async function handleRun() {
    if (running) return
    setRunning(true)
    setError(null)
    setOutcomes(null)
    setStatus(language === 'python' ? 'loading' : null)
    try {
      const tests = challenge.tests.map((test) => ({ args: test.args as unknown[] }))
      let response: RunResponse
      if (language === 'python') {
        response = await runPython(code, challenge.functionName, tests, setStatus)
      } else {
        response = await runJavaScript(code, challenge.functionName, tests)
      }
      const evaluated = evaluateFunctionTests(
        challenge.functionName,
        challenge.tests.map((test) => ({
          label: test.label,
          args: test.args as unknown[],
          expected: test.expected as unknown,
        })),
        response,
      )
      setError(evaluated.error)
      setOutcomes(evaluated.outcomes)
      await onDraft(code)
      if (!evaluated.error && evaluated.outcomes.length > 0 && evaluated.outcomes.every((item) => item.passed)) {
        await onPassed(code)
      }
    } finally {
      setRunning(false)
      setStatus(null)
    }
  }

  function handleReset() {
    setCode(challenge.starter)
    setOutcomes(null)
    setError(null)
    onDraft(challenge.starter)
  }

  return (
    <div className="coding-work coding-work--wide">
      <div className="coding-work__pane">
        <div className="coding-work__head">
          <h3>Your code</h3>
          <div className="row">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHint((value) => !value)}
              icon={<Icon name="lightbulb" size={16} />}
            >
              {showHint ? 'Hide hint' : 'Hint'}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleReset} icon={<Icon name="refresh" size={16} />}>
              Reset
            </Button>
            <Button size="sm" onClick={() => void handleRun()} disabled={running} icon={<Icon name="play" size={16} />}>
              {running ? 'Running…' : 'Run tests'}
            </Button>
          </div>
        </div>
        {showHint ? <p className="coding-hint">{challenge.hint}</p> : null}
        <label className="sr-only" htmlFor={editorId}>
          {language === 'python' ? 'Python code' : 'JavaScript code'}
        </label>
        <textarea
          id={editorId}
          className="code-editor code-editor--code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          rows={11}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
        />
        {language === 'python' && status === 'loading' ? (
          <p className="coding-status" role="status">
            Loading the Python engine… The first run downloads it, so it needs internet once. After
            that it stays on this device for this session.
          </p>
        ) : null}
        {language === 'python' && status === 'running' ? (
          <p className="coding-status" role="status">
            Running your Python code…
          </p>
        ) : null}
      </div>

      <div className="coding-work__pane">
        <h3>Tests</h3>
        {error ? (
          <p className="coding-error" role="alert">
            {error}
          </p>
        ) : null}
        {outcomes === null && !error ? (
          <p className="muted">
            Press <strong>Run tests</strong> to try your function. Each test shows what it expected
            and what your code returned.
          </p>
        ) : null}
        {outcomes ? (
          <ul className="check-list" aria-label="Test results">
            {outcomes.map((outcome) => (
              <li key={outcome.label} className={`check ${outcome.passed ? 'check--passed' : 'check--failed'}`}>
                <Icon name={outcome.passed ? 'check' : 'x'} size={16} />
                <span>
                  <span className="check__label">{outcome.label}</span>
                  <span className="check__detail">{outcome.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        {outcomes && outcomes.every((outcome) => outcome.passed) ? (
          <p className="coding-success" role="status">
            All tests passed. Challenge complete!
          </p>
        ) : null}
      </div>
    </div>
  )
}
