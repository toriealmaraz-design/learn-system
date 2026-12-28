import { describe, expect, it } from 'vitest'
import { reviewIntervalDays, scheduleCard, selectDueCards, type DueCardLike } from './leitner'

describe('scheduleCard', () => {
  it('sends a missed question to box 1 and brings it back tomorrow', () => {
    expect(scheduleCard(null, false, '2026-03-10')).toEqual({ box: 1, dueAt: '2026-03-11' })
  })

  it('moves a correct answer up one box with the matching interval', () => {
    expect(scheduleCard(1, true, '2026-03-10')).toEqual({ box: 2, dueAt: '2026-03-13' })
    expect(scheduleCard(2, true, '2026-03-10')).toEqual({ box: 3, dueAt: '2026-03-17' })
    expect(scheduleCard(3, true, '2026-03-10')).toEqual({ box: 4, dueAt: '2026-03-24' })
    // Box 4 is the top box.
    expect(scheduleCard(4, true, '2026-03-10')).toEqual({ box: 4, dueAt: '2026-03-24' })
  })

  it('sends a wrong review answer back to box 1', () => {
    expect(scheduleCard(4, false, '2026-03-10')).toEqual({ box: 1, dueAt: '2026-03-11' })
  })

  it('uses 1, 3, 7 and 14 day intervals', () => {
    expect([1, 2, 3, 4].map(reviewIntervalDays)).toEqual([1, 3, 7, 14])
  })
})

const card = (id: string, lessonId: string, dueAt: string, box = 1): DueCardLike => ({
  id,
  lessonId,
  exerciseId: id,
  box,
  dueAt,
})

describe('selectDueCards', () => {
  const today = '2026-03-10'

  it('only picks cards that are due today or earlier', () => {
    const cards = [
      card('a', 'l1', '2026-03-10'),
      card('b', 'l1', '2026-03-09'),
      card('c', 'l2', '2026-03-11'),
    ]
    expect(selectDueCards(cards, today).map((item) => item.id)).toEqual(['b', 'a'])
  })

  it('never returns more than ten questions', () => {
    const cards = Array.from({ length: 25 }, (_, index) =>
      card(`c${index}`, `lesson-${index % 5}`, '2026-03-01'),
    )
    expect(selectDueCards(cards, today)).toHaveLength(10)
  })

  it('mixes lessons instead of drilling one lesson in a row', () => {
    const cards = [
      card('a1', 'l1', '2026-03-01'),
      card('a2', 'l1', '2026-03-02'),
      card('a3', 'l1', '2026-03-03'),
      card('b1', 'l2', '2026-03-04'),
      card('c1', 'l3', '2026-03-05'),
    ]
    const mixed = selectDueCards(cards, today).map((item) => item.id)
    expect(mixed).toEqual(['a1', 'b1', 'c1', 'a2', 'a3'])
  })
})
