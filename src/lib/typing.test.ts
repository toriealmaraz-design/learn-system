import { describe, expect, it } from 'vitest'
import { stagesForClass, TYPING_STAGES } from '../content/typing'
import {
  charStates,
  computeAccuracy,
  computeWpm,
  evaluateStage,
  practiceSentences,
  stageUnlocked,
} from './typing'

describe('typing metrics', () => {
  it('calculates accuracy as a rounded percentage', () => {
    expect(computeAccuracy(100, 91)).toBe(91)
    expect(computeAccuracy(3, 2)).toBe(67)
    expect(computeAccuracy(0, 0)).toBe(0)
  })

  it('accepts 90% and above as a pass', () => {
    expect(evaluateStage(90)).toBe(true)
    expect(evaluateStage(89.9)).toBe(false)
  })

  it('calculates words per minute from five characters per word', () => {
    // 100 correct characters in one minute = 20 WPM.
    expect(computeWpm(100, 60_000)).toBe(20)
    // 50 characters in 30 seconds = 20 WPM.
    expect(computeWpm(50, 30_000)).toBe(20)
    expect(computeWpm(50, 0)).toBe(0)
    expect(computeWpm(0, 60_000)).toBe(0)
  })

  it('marks each typed character against the target', () => {
    expect(charStates('cat', 'ca')).toEqual(['correct', 'correct', 'pending'])
    expect(charStates('cat', 'cxt')).toEqual(['correct', 'wrong', 'correct'])
    expect(charStates('cat', '')).toEqual(['pending', 'pending', 'pending'])
  })
})

describe('typing stages', () => {
  const stages = stagesForClass('B4')
  const ids = stages.map((stage) => stage.id)

  it('runs home row, top row, bottom row, capitals and sentences', () => {
    expect(ids).toEqual([
      'home-row',
      'top-row',
      'bottom-row',
      'capitals-punctuation',
      'sentences',
    ])
    expect(TYPING_STAGES).toHaveLength(5)
  })

  it('unlocks the first stage and then only after a pass', () => {
    expect(stageUnlocked(stages, new Set(), 0)).toBe(true)
    expect(stageUnlocked(stages, new Set(), 1)).toBe(false)
    expect(stageUnlocked(stages, new Set(['home-row']), 1)).toBe(true)
    expect(stageUnlocked(stages, new Set(['home-row']), 2)).toBe(false)
    expect(stageUnlocked(stages, new Set(['home-row', 'top-row']), 2)).toBe(true)
  })

  it('picks sensible practice sentences from finished lessons', () => {
    const sentences = practiceSentences(
      [
        'Too short.',
        'Water boils when it gets very hot and turns into steam.',
        'A'.repeat(200),
        'Roots take in water from the soil and hold the plant firmly.',
      ],
      4,
    )
    expect(sentences).toHaveLength(2)
    expect(sentences[0]).toContain('Water boils')
  })
})
