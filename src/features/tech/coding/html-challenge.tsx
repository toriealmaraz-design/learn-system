import { useEffect, useId, useState } from 'react'
import type { HtmlChallenge } from '../../../content/coding'
import { Button } from '../../../components/button'
import { Icon } from '../../../components/icon'
import { evaluateHtmlChecks } from '../../../lib/coding/html-checks'
import type { CheckOutcome } from '../../../lib/coding/blocks'

type HtmlChallengeProps = {
  challenge: HtmlChallenge
  savedCode?: string
  onPassed: (code: string) => Promise<void> | void
  onDraft: (code: string) => Promise<void> | void
}

export function HtmlChallenge({ challenge, savedCode, onPassed, onDraft }: HtmlChallengeProps) {
  const [code, setCode] = useState(savedCode && savedCode.trim() ? savedCode : challenge.starter)
  const [preview, setPreview] = useState(code)
  const [checks, setChecks] = useState<CheckOutcome[] | null>(null)
  const [showHint, setShowHint] = useState(false)
  const editorId = useId()

  // Live preview: update shortly after typing stops so the page can settle.
  useEffect(() => {
    const timer = window.setTimeout(() => setPreview(code), 350)
    return () => window.clearTimeout(timer)
  }, [code])

  async function handleCheck() {
    const outcomes = evaluateHtmlChecks(code, challenge.tests)
    setChecks(outcomes)
    await onDraft(code)
    if (outcomes.every((outcome) => outcome.passed)) await onPassed(code)
  }

  function handleReset() {
    setCode(challenge.starter)
    setChecks(null)
    onDraft(challenge.starter)
  }

  const checkList: CheckOutcome[] =
    checks ?? challenge.tests.map((test) => ({ id: test.label, label: test.label, passed: false }))

  return (
    <div className="coding-work coding-work--wide">
      <div className="coding-work__pane">
        <div className="coding-work__head">
          <h3>Your code</h3>
          <div className="row">
            <Button variant="ghost" size="sm" onClick={handleReset} icon={<Icon name="refresh" size={16} />}>
              Reset
            </Button>
            <Button size="sm" onClick={() => void handleCheck()} icon={<Icon name="check" size={16} />}>
              Check my work
            </Button>
          </div>
        </div>
        <label className="sr-only" htmlFor={editorId}>
          HTML and CSS code
        </label>
        <textarea
          id={editorId}
          className="code-editor"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          rows={16}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
        />
        <div className="coding-checks">
          <p className="eyebrow">Checks</p>
          <ul className="check-list" aria-label="Checks">
            {checkList.map((check) => (
              <li
                key={check.id}
                className={`check ${checks ? (check.passed ? 'check--passed' : 'check--failed') : ''}`}
              >
                <Icon name={checks ? (check.passed ? 'check' : 'x') : 'target'} size={16} />
                <span>{check.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="coding-work__pane">
        <div className="coding-work__head">
          <h3>Live preview</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint((value) => !value)}
            icon={<Icon name="lightbulb" size={16} />}
          >
            {showHint ? 'Hide hint' : 'Hint'}
          </Button>
        </div>
        {showHint ? <p className="coding-hint">{challenge.hint}</p> : null}
        <iframe
          title="Live preview of your web page"
          className="html-preview"
          sandbox="allow-scripts"
          srcDoc={preview}
        />
        <p className="subtle">
          The preview updates as you type. It runs in its own safe frame and cannot touch the rest
          of the app.
        </p>
      </div>
    </div>
  )
}
