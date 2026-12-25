import { useState, type ReactNode } from 'react'
import type { BlockChallenge, BlockKind, BlockNode } from '../../../content/coding'
import { Button } from '../../../components/button'
import { Icon, type IconName } from '../../../components/icon'
import {
  BLOCK_CHECK_LABELS,
  BLOCK_LIBRARY,
  DIRECTION_NAMES,
  evaluateBlockChecks,
  parseProgram,
  runBlocks,
  type BlockRunResult,
  type CheckOutcome,
} from '../../../lib/coding/blocks'

const BLOCK_ICONS: Record<BlockKind, IconName> = {
  forward: 'arrowRight',
  left: 'chevronLeft',
  right: 'chevronRight',
  repeat: 'review',
  ifBlocked: 'target',
}

function nodeLabel(node: BlockNode): string {
  switch (node.kind) {
    case 'forward':
      return BLOCK_LIBRARY.forward.label
    case 'left':
      return BLOCK_LIBRARY.left.label
    case 'right':
      return BLOCK_LIBRARY.right.label
    case 'repeat':
      return `Repeat ${node.times} time${node.times === 1 ? '' : 's'}`
    case 'ifBlocked':
      return 'If blocked ahead, then'
  }
}

function makeBlock(kind: BlockKind): BlockNode {
  switch (kind) {
    case 'forward':
    case 'left':
    case 'right':
      return { kind }
    case 'repeat':
      return { kind, times: 2, body: [] }
    case 'ifBlocked':
      return { kind, body: [] }
  }
}

function WorldGrid({ challenge, result }: { challenge: BlockChallenge; result: BlockRunResult | null }) {
  const walls = new Set(challenge.walls.map((cell) => `${cell.x},${cell.y}`))
  const gems = new Set(challenge.gems.map((cell) => `${cell.x},${cell.y}`))
  const collected = new Set(result?.collected ?? [])
  const robot = result ? result.end : challenge.start

  const rows: ReactNode[] = []
  for (let y = 0; y < challenge.height; y += 1) {
    for (let x = 0; x < challenge.width; x += 1) {
      const key = `${x},${y}`
      const isRobot = robot.x === x && robot.y === y
      const isWall = walls.has(key)
      const isGem = gems.has(key) && !collected.has(key)
      const isGoal = challenge.flag.x === x && challenge.flag.y === y
      const classes = ['grid-cell']
      if (isWall) classes.push('grid-cell--wall')
      if (isGoal) classes.push('grid-cell--goal')
      if (isGem) classes.push('grid-cell--gem')
      rows.push(
        <div key={key} className={classes.join(' ')} aria-hidden="true">
          {isRobot ? (
            <span className="grid-cell__robot" style={{ transform: `rotate(${robot.dir * 90}deg)` }}>
              ▲
            </span>
          ) : isGem ? (
            <Icon name="star" size={18} />
          ) : isGoal ? (
            <Icon name="target" size={18} />
          ) : null}
        </div>,
      )
    }
  }

  const description = `Grid with ${challenge.width} columns and ${challenge.height} rows. The robot starts at column ${challenge.start.x + 1}, row ${challenge.start.y + 1} facing ${DIRECTION_NAMES[challenge.start.dir]}. The flag is at column ${challenge.flag.x + 1}, row ${challenge.flag.y + 1}. There are ${challenge.gems.length} gem${challenge.gems.length === 1 ? '' : 's'} and ${challenge.walls.length} wall${challenge.walls.length === 1 ? '' : 's'}.`

  return (
    <div className="blocks-grid-wrap">
      <div
        className="blocks-grid"
        style={{ gridTemplateColumns: `repeat(${challenge.width}, minmax(0, 1fr))` }}
      >
        {rows}
      </div>
      <p className="sr-only">{description}</p>
      {result ? (
        <p className="blocks-grid__status" role="status">
          The robot finished at column {result.end.x + 1}, row {result.end.y + 1}, facing{' '}
          {DIRECTION_NAMES[result.end.dir]}, after {result.actions} action
          {result.actions === 1 ? '' : 's'}.
        </p>
      ) : null}
    </div>
  )
}

function BlockList({
  nodes,
  onChange,
  allowed,
  depth,
}: {
  nodes: BlockNode[]
  onChange: (nodes: BlockNode[]) => void
  allowed: BlockKind[]
  depth: number
}) {
  const canNest = depth < 3

  function add(kind: BlockKind) {
    onChange([...nodes, makeBlock(kind)])
  }

  function replace(index: number, next: BlockNode) {
    onChange(nodes.map((node, position) => (position === index ? next : node)))
  }

  function remove(index: number) {
    onChange(nodes.filter((_, position) => position !== index))
  }

  return (
    <div className={`block-list${depth > 0 ? ' block-list--nested' : ''}`}>
      {nodes.length === 0 ? (
        <p className="block-list__empty">
          {depth === 0 ? 'Your program is empty. Add blocks below.' : 'Nothing inside yet. Add blocks here.'}
        </p>
      ) : (
        <ol className="block-list__items">
          {nodes.map((node, index) => {
            const label = nodeLabel(node)
            return (
              <li key={`${index}-${node.kind}`} className={`block block--${node.kind}`}>
                <div className="block__row">
                  <span className="block__icon" aria-hidden="true">
                    <Icon name={BLOCK_ICONS[node.kind]} size={18} />
                  </span>
                  <span className="block__label">{label}</span>
                  {node.kind === 'repeat' ? (
                    <span className="block__stepper">
                      <button
                        type="button"
                        aria-label="Fewer repeats"
                        disabled={node.times <= 1}
                        onClick={() => replace(index, { ...node, times: Math.max(1, node.times - 1) })}
                      >
                        −
                      </button>
                      <span className="block__times">{node.times}</span>
                      <button
                        type="button"
                        aria-label="More repeats"
                        disabled={node.times >= 10}
                        onClick={() => replace(index, { ...node, times: Math.min(10, node.times + 1) })}
                      >
                        +
                      </button>
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className="block__remove"
                    aria-label={`Remove ${label}`}
                    onClick={() => remove(index)}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
                {node.kind === 'repeat' || node.kind === 'ifBlocked' ? (
                  <div className="block__body">
                    <BlockList
                      nodes={node.body}
                      onChange={(body) => replace(index, { ...node, body })}
                      allowed={allowed}
                      depth={depth + 1}
                    />
                  </div>
                ) : null}
              </li>
            )
          })}
        </ol>
      )}

      <div className="block-palette" role="group" aria-label="Add a block">
        {allowed.map((kind) => (
          <button
            key={kind}
            type="button"
            className="block-palette__item"
            onClick={() => add(kind)}
            disabled={!canNest && (kind === 'repeat' || kind === 'ifBlocked')}
          >
            <Icon name={BLOCK_ICONS[kind]} size={16} />
            {BLOCK_LIBRARY[kind].label}
          </button>
        ))}
      </div>
    </div>
  )
}

type BlocksPuzzleProps = {
  challenge: BlockChallenge
  savedCode?: string
  onPassed: (code: string) => Promise<void> | void
  onDraft: (code: string) => Promise<void> | void
}

export function BlocksPuzzle({ challenge, savedCode, onPassed, onDraft }: BlocksPuzzleProps) {
  const [program, setProgram] = useState<BlockNode[]>(() => parseProgram(savedCode))
  const [run, setRun] = useState<BlockRunResult | null>(null)
  const [checks, setChecks] = useState<CheckOutcome[] | null>(null)
  const [showHint, setShowHint] = useState(false)
  const checkList: CheckOutcome[] =
    checks ?? challenge.tests.map((id) => ({ id, label: BLOCK_CHECK_LABELS[id], passed: false }))

  async function handleRun() {
    const result = runBlocks(challenge, program)
    const outcomes = evaluateBlockChecks(challenge, result)
    setRun(result)
    setChecks(outcomes)
    const code = JSON.stringify(program)
    await onDraft(code)
    if (outcomes.every((outcome) => outcome.passed)) await onPassed(code)
  }

  function handleReset() {
    setProgram([])
    setRun(null)
    setChecks(null)
    onDraft('[]')
  }

  return (
    <div className="coding-work">
      <div className="coding-work__pane">
        <div className="coding-work__head">
          <h3>Robot world</h3>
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
        <WorldGrid challenge={challenge} result={run} />
        <div className="coding-checks">
          <p className="eyebrow">Checks for this puzzle</p>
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
          {run?.limitReached ? (
            <p className="coding-error" role="alert">
              The robot stopped after {run.actions} actions. That is the safe limit — try a shorter
              program, perhaps with a smaller repeat count.
            </p>
          ) : null}
        </div>
      </div>

      <div className="coding-work__pane">
        <div className="coding-work__head">
          <h3>Your blocks</h3>
          <div className="row">
            <Button variant="ghost" size="sm" onClick={handleReset} icon={<Icon name="refresh" size={16} />}>
              Clear
            </Button>
            <Button size="sm" onClick={() => void handleRun()} icon={<Icon name="play" size={16} />}>
              Run program
            </Button>
          </div>
        </div>
        <BlockList nodes={program} onChange={setProgram} allowed={challenge.allowed} depth={0} />
      </div>
    </div>
  )
}
