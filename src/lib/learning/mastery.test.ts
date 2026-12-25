import { describe, expect, it } from 'vitest'
import { clampDailyGoal, summariseLesson, xpForLesson } from './mastery'

const outcomes = (pattern: boolean[]) =>
  pattern.map((firstTryCorrect, index) => ({
    exerciseId: `q${index + 1}`,
    correct: firstTryCorrect,
    firstTryCorrect,
  }))

describe('summariseLesson', () => {
  it('requires every exercise to be attempted before a lesson is completed', () => {
    const result = summariseLesson(4, outcomes([true, true, true]))
    expect(result.attempted).toBe(3)
    expect(result.completed).toBe(false)
    expect(result.mastered).toBe(false)
  })

  it('masters a lesson at 80% of exercises right on the first try', () => {
    const fourOfFive = summariseLesson(5, outcomes([true, true, true, true, false]))
    expect(fourOfFive.firstTryScore).toBe(80)
    expect(fourOfFive.completed).toBe(true)
    expect(fourOfFive.mastered).toBe(true)

    const threeOfFive = summariseLesson(5, outcomes([true, true, true, false, false]))
    expect(threeOfFive.firstTryScore).toBe(60)
    expect(threeOfFive.completed).toBe(true)
    expect(threeOfFive.mastered).toBe(false)
  })

  it('counts an exercise once even when it was answered several times', () => {
    const result = summariseLesson(2, [
      { exerciseId: 'q1', correct: false, firstTryCorrect: false },
      { exerciseId: 'q1', correct: true, firstTryCorrect: false },
      { exerciseId: 'q2', correct: true, firstTryCorrect: true },
    ])
    expect(result.attempted).toBe(2)
    expect(result.firstTryCorrect).toBe(1)
    expect(result.firstTryScore).toBe(50)
  })
})

describe('xpForLesson', () => {
  const perfect = summariseLesson(4, outcomes([true, true, true, true]))
  const partial = summariseLesson(4, outcomes([true, true, false, false]))

  it('gives 20 XP for finishing, plus 10 for mastering straight away', () => {
    expect(xpForLesson(null, perfect)).toEqual({
      xp: 30,
      reasons: ['Finished the lesson +20', 'Mastered it first time +10'],
    })
    expect(xpForLesson(null, partial).xp).toBe(20)
  })

  it('gives nothing while the lesson is not completed', () => {
    const incomplete = summariseLesson(4, outcomes([true, true]))
    expect(xpForLesson(null, incomplete).xp).toBe(0)
    expect(xpForLesson({ completed: true, mastered: false, firstTryScore: 50 }, incomplete).xp).toBe(0)
  })

  it('rewards reaching mastery and a clear improvement on a repeated lesson', () => {
    const previous = { completed: true, mastered: false, firstTryScore: 50 }
    const masteredNow = summariseLesson(6, outcomes([true, true, true, true, true, false]))
    expect(masteredNow.firstTryScore).toBe(83)
    expect(xpForLesson(previous, masteredNow)).toEqual({
      xp: 15,
      reasons: ['Reached mastery +10', 'Beat your best score +5'],
    })
    // A 10 point gain that still does not reach mastery earns only the improvement bonus.
    const nearly = summariseLesson(4, outcomes([true, true, true, false]))
    expect(xpForLesson(previous, nearly).xp).toBe(5)
    // Same score again: nothing to earn.
    expect(
      xpForLesson({ completed: true, mastered: false, firstTryScore: 50 }, partial).xp,
    ).toBe(0)
    // An improvement of less than 10 points does not count.
    const smallGain = summariseLesson(
      12,
      outcomes([true, true, true, true, true, true, true, false, false, false, false, false]),
    )
    expect(smallGain.firstTryScore).toBe(58)
    expect(
      xpForLesson({ completed: true, mastered: false, firstTryScore: 50 }, smallGain).xp,
    ).toBe(0)
  })

  it('never gives XP again for a lesson that is already mastered', () => {
    const mastered = { completed: true, mastered: true, firstTryScore: 100 }
    expect(xpForLesson(mastered, perfect).xp).toBe(0)
    expect(xpForLesson(mastered, partial).xp).toBe(0)
  })
})

describe('clampDailyGoal', () => {
  it('keeps the goal between 1 and 3', () => {
    expect(clampDailyGoal(0)).toBe(1)
    expect(clampDailyGoal(2)).toBe(2)
    expect(clampDailyGoal(9)).toBe(3)
  })
})
