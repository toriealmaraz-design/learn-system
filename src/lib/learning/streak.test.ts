import { describe, expect, it } from 'vitest'
import { computeCurrentStreak, computeLongestStreak } from './streak'

describe('computeCurrentStreak', () => {
  it('is zero with no activity at all', () => {
    expect(computeCurrentStreak([], '2026-03-10')).toBe(0)
  })

  it('counts consecutive days up to today', () => {
    expect(computeCurrentStreak(['2026-03-08', '2026-03-09', '2026-03-10'], '2026-03-10')).toBe(3)
  })

  it('still counts today as pending when nothing is done yet', () => {
    expect(computeCurrentStreak(['2026-03-08', '2026-03-09'], '2026-03-10')).toBe(2)
  })

  it('allows one missed day in a week', () => {
    // Missed 9 March, back on 10 March.
    expect(computeCurrentStreak(['2026-03-05', '2026-03-06', '2026-03-07', '2026-03-08', '2026-03-10'], '2026-03-10')).toBe(5)
  })

  it('breaks after two missed days within the same week', () => {
    // Missed 7 March and 9 March, only two days apart.
    const dates = ['2026-03-04', '2026-03-05', '2026-03-06', '2026-03-08', '2026-03-10']
    expect(computeCurrentStreak(dates, '2026-03-10')).toBe(2)
  })

  it('counts across month and year boundaries', () => {
    const dates = ['2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02']
    expect(computeCurrentStreak(dates, '2026-01-02')).toBe(4)
    // The next day is unfinished, so the streak is still alive.
    expect(computeCurrentStreak(dates, '2026-01-03')).toBe(4)
    // Two whole missed days (3 and 4 January) use up the one free miss and end the streak.
    expect(computeCurrentStreak(dates, '2026-01-05')).toBe(0)
  })

  it('handles February in a leap year', () => {
    const dates = ['2028-02-27', '2028-02-28', '2028-02-29', '2028-03-01']
    expect(computeCurrentStreak(dates, '2028-03-01')).toBe(4)
  })

  it('ignores duplicate and invalid dates', () => {
    const dates = ['2026-03-09', '2026-03-09', 'not-a-date', '2026-03-10']
    expect(computeCurrentStreak(dates, '2026-03-10')).toBe(2)
  })

  it('reports the longest run for badge and parent views', () => {
    const dates = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-02-01', '2026-02-02']
    expect(computeLongestStreak(dates, '2026-02-02')).toBe(3)
  })
})
