import type { BlockChallenge, BlockCheckId, BlockNode, Cell, Direction } from '../../content/coding'

/** Grid world for the B4 block puzzles. Expanding a program is bounded by an action limit. */

export const ACTION_LIMIT = 500
const MAX_DEPTH = 12
const MAX_REPEAT = 50

export const DIRECTION_NAMES: Record<Direction, string> = {
  0: 'north',
  1: 'east',
  2: 'south',
  3: 'west',
}

export const DIRECTION_VECTORS: Record<Direction, Cell> = {
  0: { x: 0, y: -1 },
  1: { x: 1, y: 0 },
  2: { x: 0, y: 1 },
  3: { x: -1, y: 0 },
}

export function cellKey(cell: Cell): string {
  return `${cell.x},${cell.y}`
}

export interface BlockRunResult {
  end: Cell & { dir: Direction }
  collected: string[]
  path: Cell[]
  actions: number
  blockedHits: number
  usedLoop: boolean
  usedIf: boolean
  limitReached: boolean
  steps: number
}

export function runBlocks(
  challenge: BlockChallenge,
  program: BlockNode[],
  limit: number = ACTION_LIMIT,
): BlockRunResult {
  const walls = new Set(challenge.walls.map(cellKey))
  const gems = new Set(challenge.gems.map(cellKey))
  const collected = new Set<string>()
  const path: Cell[] = []

  let x = challenge.start.x
  let y = challenge.start.y
  let dir: Direction = challenge.start.dir

  const state = { actions: 0, blockedHits: 0, usedLoop: false, usedIf: false, limitReached: false, steps: 0 }
  const maxSteps = limit * 4

  function inside(cellX: number, cellY: number): boolean {
    return cellX >= 0 && cellY >= 0 && cellX < challenge.width && cellY < challenge.height
  }

  function blockedAhead(): boolean {
    const vector = DIRECTION_VECTORS[dir]
    const nextX = x + vector.x
    const nextY = y + vector.y
    return !inside(nextX, nextY) || walls.has(`${nextX},${nextY}`)
  }

  function collect(): void {
    const key = `${x},${y}`
    if (gems.has(key)) collected.add(key)
  }

  function walk(nodes: BlockNode[], depth: number): void {
    if (depth > MAX_DEPTH) {
      state.limitReached = true
      return
    }
    for (const node of nodes) {
      if (state.limitReached) return
      state.steps += 1
      if (state.steps > maxSteps) {
        state.limitReached = true
        return
      }
      switch (node.kind) {
        case 'forward': {
          state.actions += 1
          if (blockedAhead()) {
            state.blockedHits += 1
            break
          }
          const vector = DIRECTION_VECTORS[dir]
          x += vector.x
          y += vector.y
          path.push({ x, y })
          collect()
          break
        }
        case 'left':
          state.actions += 1
          dir = ((dir + 3) % 4) as Direction
          break
        case 'right':
          state.actions += 1
          dir = ((dir + 1) % 4) as Direction
          break
        case 'repeat': {
          state.usedLoop = true
          const times = Math.min(MAX_REPEAT, Math.max(1, Math.round(node.times)))
          for (let count = 0; count < times; count += 1) {
            if (state.limitReached) return
            walk(node.body, depth + 1)
          }
          break
        }
        case 'ifBlocked': {
          state.usedIf = true
          if (blockedAhead()) walk(node.body, depth + 1)
          break
        }
      }
      if (state.actions > limit) {
        state.limitReached = true
        return
      }
    }
  }

  collect()
  walk(program, 0)

  return {
    end: { x, y, dir },
    collected: [...collected],
    path,
    actions: state.actions,
    blockedHits: state.blockedHits,
    usedLoop: state.usedLoop,
    usedIf: state.usedIf,
    limitReached: state.limitReached,
    steps: state.steps,
  }
}

export const BLOCK_CHECK_LABELS: Record<BlockCheckId, string> = {
  'reach-goal': 'Reach the flag',
  'all-gems': 'Collect every gem',
  'used-loop': 'Use a repeat loop',
  'used-if': 'Use an if blocked block',
}

export interface CheckOutcome {
  id: string
  label: string
  passed: boolean
}

export function evaluateBlockChecks(
  challenge: BlockChallenge,
  result: BlockRunResult,
): CheckOutcome[] {
  return challenge.tests.map((id) => {
    let passed = false
    switch (id) {
      case 'reach-goal':
        passed = result.end.x === challenge.flag.x && result.end.y === challenge.flag.y
        break
      case 'all-gems':
        passed = result.collected.length === challenge.gems.length
        break
      case 'used-loop':
        passed = result.usedLoop
        break
      case 'used-if':
        passed = result.usedIf
        break
    }
    return { id, label: BLOCK_CHECK_LABELS[id], passed }
  })
}

export const BLOCK_LIBRARY: Record<
  Exclude<BlockNode['kind'], never>,
  { label: string; short: string }
> = {
  forward: { label: 'Move forward', short: 'Forward' },
  left: { label: 'Turn left', short: 'Turn left' },
  right: { label: 'Turn right', short: 'Turn right' },
  repeat: { label: 'Repeat', short: 'Repeat' },
  ifBlocked: { label: 'If blocked ahead', short: 'If blocked' },
}

export function isBlockNodeKind(value: unknown): value is BlockNode['kind'] {
  return (
    value === 'forward' ||
    value === 'left' ||
    value === 'right' ||
    value === 'repeat' ||
    value === 'ifBlocked'
  )
}

function parseNodes(value: unknown, depth: number): BlockNode[] {
  if (!Array.isArray(value) || depth > 4) return []
  const nodes: BlockNode[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue
    const record = raw as Record<string, unknown>
    const kind = record.kind
    if (!isBlockNodeKind(kind)) continue
    if (kind === 'forward' || kind === 'left' || kind === 'right') {
      nodes.push({ kind })
    } else if (kind === 'repeat') {
      const times = typeof record.times === 'number' ? Math.min(10, Math.max(1, Math.round(record.times))) : 2
      nodes.push({ kind, times, body: parseNodes(record.body, depth + 1) })
    } else {
      nodes.push({ kind, body: parseNodes(record.body, depth + 1) })
    }
  }
  return nodes
}

/** Reads a saved block program back from storage, ignoring anything malformed. */
export function parseProgram(json: string | undefined | null): BlockNode[] {
  if (!json) return []
  try {
    return parseNodes(JSON.parse(json), 0)
  } catch {
    return []
  }
}
