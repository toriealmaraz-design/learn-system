import { describe, expect, it } from 'vitest'
import {
  answerKey,
  buildSpokenPrompt,
  displayOptions,
  displayOrderItems,
  displayPairs,
  markResponse,
} from './marking'
import type { Exercise } from '../../content/schema'

const multipleChoice: Exercise = {
  id: 'q1',
  sectionId: 's1',
  type: 'multiple_choice',
  prompt: 'Which one is living?',
  options: ['Stone', 'Mango tree', 'Cup'],
  answer: 'Mango tree',
  explanation: 'It grows.',
}

const trueFalse: Exercise = {
  id: 'q2',
  sectionId: 's1',
  type: 'true_false',
  prompt: 'Plants need light.',
  answer: true,
  explanation: 'Leaves use sunlight.',
}

const fillBlank: Exercise = {
  id: 'q3',
  sectionId: 's1',
  type: 'fill_in_blank',
  prompt: 'The ______ take in water.',
  answers: ['roots', 'root'],
  explanation: 'Roots drink.',
}

const matchPairs: Exercise = {
  id: 'q4',
  sectionId: 's1',
  type: 'match_pairs',
  prompt: 'Match.',
  pairs: [
    { left: 'Roots', right: 'Water' },
    { left: 'Leaves', right: 'Food' },
  ],
  explanation: 'Each part has a job.',
}

const putInOrder: Exercise = {
  id: 'q5',
  sectionId: 's1',
  type: 'put_in_order',
  prompt: 'Order the steps.',
  items: [
    { id: 'a', text: 'First' },
    { id: 'b', text: 'Second' },
    { id: 'c', text: 'Third' },
  ],
  explanation: 'Yes.',
}

describe('markResponse', () => {
  it('marks multiple choice by value, not position', () => {
    expect(markResponse(multipleChoice, { type: 'multiple_choice', value: 'Mango tree' }).correct).toBe(true)
    expect(markResponse(multipleChoice, { type: 'multiple_choice', value: 'Stone' }).correct).toBe(false)
  })

  it('marks true or false', () => {
    expect(markResponse(trueFalse, { type: 'true_false', value: true }).correct).toBe(true)
    expect(markResponse(trueFalse, { type: 'true_false', value: false }).correct).toBe(false)
  })

  it('ignores capitals, spacing and final punctuation in fill the blank', () => {
    expect(markResponse(fillBlank, { type: 'fill_in_blank', value: '  ROOTS. ' }).correct).toBe(true)
    expect(markResponse(fillBlank, { type: 'fill_in_blank', value: 'Root' }).correct).toBe(true)
    expect(markResponse(fillBlank, { type: 'fill_in_blank', value: 'leaf' }).correct).toBe(false)
    expect(markResponse(fillBlank, { type: 'fill_in_blank', value: '   ' }).correct).toBe(false)
  })

  it('marks match pairs only when every pair is right and complete', () => {
    expect(
      markResponse(matchPairs, {
        type: 'match_pairs',
        value: [
          { left: 'Leaves', right: 'Food' },
          { left: 'Roots', right: 'Water' },
        ],
      }).correct,
    ).toBe(true)
    expect(
      markResponse(matchPairs, {
        type: 'match_pairs',
        value: [
          { left: 'Leaves', right: 'Water' },
          { left: 'Roots', right: 'Food' },
        ],
      }).correct,
    ).toBe(false)
    expect(
      markResponse(matchPairs, {
        type: 'match_pairs',
        value: [{ left: 'Leaves', right: 'Food' }],
      }).correct,
    ).toBe(false)
    // The same left item used twice must not pass.
    expect(
      markResponse(matchPairs, {
        type: 'match_pairs',
        value: [
          { left: 'Leaves', right: 'Food' },
          { left: 'Leaves', right: 'Water' },
        ],
      }).correct,
    ).toBe(false)
  })

  it('marks put in order by the exact sequence of ids', () => {
    expect(markResponse(putInOrder, { type: 'put_in_order', value: ['a', 'b', 'c'] }).correct).toBe(true)
    expect(markResponse(putInOrder, { type: 'put_in_order', value: ['a', 'c', 'b'] }).correct).toBe(false)
    expect(markResponse(putInOrder, { type: 'put_in_order', value: ['a', 'b'] }).correct).toBe(false)
  })

  it('rejects a response of the wrong type without throwing', () => {
    expect(markResponse(multipleChoice, { type: 'true_false', value: true }).correct).toBe(false)
  })
})

describe('display helpers', () => {
  it('produces a readable worked answer for every type', () => {
    expect(answerKey(multipleChoice)).toBe('Mango tree')
    expect(answerKey(trueFalse)).toBe('True')
    expect(answerKey(fillBlank)).toBe('roots')
    expect(answerKey(matchPairs)).toContain('Roots → Water')
    expect(answerKey(putInOrder)).toContain('1. First')
  })

  it('shuffles options deterministically per seed', () => {
    const first = displayOptions(multipleChoice, 'seed-1')
    const again = displayOptions(multipleChoice, 'seed-1')
    expect(first).toEqual(again)
    expect([...first].sort()).toEqual([...multipleChoice.options].sort())
  })

  it('shuffles match columns and order items without losing anything', () => {
    const columns = displayPairs(matchPairs, 'seed-1')
    expect([...columns.left].sort()).toEqual(['Leaves', 'Roots'])
    expect([...columns.right].sort()).toEqual(['Food', 'Water'])

    const items = displayOrderItems(putInOrder, 'seed-1')
    expect(items.map((item) => item.id).sort()).toEqual(['a', 'b', 'c'])
    // The order exercise never starts already solved.
    expect(items.map((item) => item.id)).not.toEqual(['a', 'b', 'c'])
  })

  it('builds a spoken prompt including the options in display order', () => {
    const spoken = buildSpokenPrompt(fillBlank, 'seed')
    expect(spoken).toContain('blank')
    expect(spoken).not.toContain('___')
    expect(buildSpokenPrompt(multipleChoice, 'seed')).toContain('Options.')
  })
})
