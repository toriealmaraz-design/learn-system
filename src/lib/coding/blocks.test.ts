import { describe, expect, it } from 'vitest'
import { BLOCK_CHALLENGES, type BlockNode } from '../../content/coding'
import {
  evaluateBlockChecks,
  parseProgram,
  runBlocks,
  type BlockRunResult,
} from './blocks'

const forward: BlockNode = { kind: 'forward' }
const left: BlockNode = { kind: 'left' }
const right: BlockNode = { kind: 'right' }
const repeat = (times: number, body: BlockNode[]): BlockNode => ({ kind: 'repeat', times, body })
const ifBlocked = (body: BlockNode[]): BlockNode => ({ kind: 'ifBlocked', body })

const solutions: Record<string, BlockNode[]> = {
  'blocks-first-steps': [forward, forward, forward, forward, forward],
  'blocks-turn-corner': [forward, forward, forward, forward, right, forward, forward, forward, forward],
  'blocks-repeat': [repeat(6, [forward])],
  'blocks-if-blocked': [
    repeat(2, [forward]),
    ifBlocked([right]),
    forward,
    forward,
    left,
    forward,
    right,
    forward,
  ],
  'blocks-gems': [repeat(5, [forward])],
}

describe('block challenges', () => {
  for (const challenge of BLOCK_CHALLENGES) {
    it(`can be solved: ${challenge.title}`, () => {
      const program = solutions[challenge.id]
      expect(program, `missing solution for ${challenge.id}`).toBeDefined()
      // Every block used must be in the challenge palette.
      const usedKinds = new Set<string>()
      const collect = (nodes: BlockNode[]) => {
        for (const node of nodes) {
          usedKinds.add(node.kind)
          if (node.kind === 'repeat' || node.kind === 'ifBlocked') collect(node.body)
        }
      }
      collect(program)
      for (const kind of usedKinds) expect(challenge.allowed).toContain(kind)

      const result = runBlocks(challenge, program)
      const checks = evaluateBlockChecks(challenge, result)
      expect(checks.every((check) => check.passed), JSON.stringify(checks)).toBe(true)
      expect(result.limitReached).toBe(false)
    })

    it(`is not solved by doing nothing: ${challenge.title}`, () => {
      const result = runBlocks(challenge, [])
      expect(evaluateBlockChecks(challenge, result).every((check) => check.passed)).toBe(false)
    })
  }

  it('stops when forward is blocked by a wall instead of walking through it', () => {
    const challenge = BLOCK_CHALLENGES[3] // has a wall in the top row
    const result = runBlocks(challenge, [forward, forward, forward])
    expect(result.end).toMatchObject({ x: 2, y: 0 })
    expect(result.blockedHits).toBe(1)
  })

  it('runs an if-blocked body only when the way ahead is blocked', () => {
    const challenge = BLOCK_CHALLENGES[3]
    const blocked = runBlocks(challenge, [forward, forward, ifBlocked([right])])
    expect(blocked.end.dir).toBe(2)
    expect(blocked.usedIf).toBe(true)

    const open = runBlocks(challenge, [ifBlocked([right])])
    expect(open.end.dir).toBe(1)
    expect(open.usedIf).toBe(true)
    expect(open.usedLoop).toBe(false)
  })

  it('bounds nested loops with an action limit so an endless program cannot hang', () => {
    const challenge = BLOCK_CHALLENGES[0]
    // repeat 10 { repeat 10 { forward } } with a small limit.
    const huge = [repeat(10, [repeat(10, [forward, forward])])]
    const result = runBlocks(challenge, huge, 25)
    expect(result.limitReached).toBe(true)
    expect(result.actions).toBeLessThanOrEqual(26)
  })

  it('caps repeat counts and ignores malformed saved programs', () => {
    const challenge = BLOCK_CHALLENGES[2]
    const result = runBlocks(challenge, [repeat(500, [forward])])
    expect(result.actions).toBeLessThanOrEqual(50)

    expect(parseProgram('not json')).toEqual([])
    expect(parseProgram(JSON.stringify([{ kind: 'fly' }, { kind: 'forward' }]))).toEqual([forward])
    expect(parseProgram(JSON.stringify([{ kind: 'repeat', times: 99, body: [{ kind: 'left' }] }]))).toEqual([
      { kind: 'repeat', times: 10, body: [{ kind: 'left' }] },
    ])
  })

  it('records the path and collects gems it passes over', () => {
    const result: BlockRunResult = runBlocks(BLOCK_CHALLENGES[4], [repeat(5, [forward])])
    expect(result.collected.sort()).toEqual(['2,0', '4,0'])
    expect(result.path).toHaveLength(5)
  })
})
