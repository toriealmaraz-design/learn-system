import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, formatDuration, formatLongDate, isValidDateKey, toDateKey } from './dates'
import { normaliseAnswer, pluralise, splitSentences, truncate } from './text'

describe('date helpers', () => {
  it('formats and parses local dates as YYYY-MM-DD', () => {
    expect(toDateKey(new Date(2026, 2, 5, 23, 59))).toBe('2026-03-05')
    expect(isValidDateKey('2026-03-05')).toBe(true)
    expect(isValidDateKey('2026-02-30')).toBe(false)
    expect(isValidDateKey('5 March 2026')).toBe(false)
  })

  it('adds days across month ends, year ends and leap days', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
    expect(addDays('2026-03-10', 14)).toBe('2026-03-24')
  })

  it('counts whole days between dates', () => {
    expect(daysBetween('2026-03-01', '2026-03-31')).toBe(30)
    expect(daysBetween('2026-03-31', '2026-03-01')).toBe(-30)
    expect(daysBetween('2026-03-10', '2026-03-10')).toBe(0)
  })

  it('formats dates and durations for people', () => {
    expect(formatLongDate('2026-03-10')).toBe('10 March 2026')
    expect(formatDuration(30_000)).toBe('less than a minute')
    expect(formatDuration(12 * 60_000)).toBe('12 min')
    expect(formatDuration(90 * 60_000)).toBe('1 h 30 min')
  })
})

describe('text helpers', () => {
  it('normalises answers so capitals, spacing and punctuation do not matter', () => {
    expect(normaliseAnswer('  Roots. ')).toBe('roots')
    expect(normaliseAnswer('GH₵5')).toBe('gh₵5')
    expect(normaliseAnswer('Café')).toBe('cafe')
    expect(normaliseAnswer("it’s")).toBe("it's")
    expect(normaliseAnswer('   ')).toBe('')
  })

  it('splits a passage into sentences, keeping punctuation', () => {
    expect(splitSentences('Plants need light. They also need water! Do they need soil? Yes.')).toEqual([
      'Plants need light.',
      'They also need water!',
      'Do they need soil?',
      'Yes.',
    ])
    expect(splitSentences('  ')).toEqual([])
    expect(splitSentences('A sentence without a full stop')).toEqual(['A sentence without a full stop'])
  })

  it('formats counts and long text', () => {
    expect(pluralise(1, 'question')).toBe('1 question')
    expect(pluralise(3, 'question')).toBe('3 questions')
    expect(truncate('Hello world', 8)).toBe('Hello w…')
    expect(truncate('Short', 8)).toBe('Short')
  })
})
