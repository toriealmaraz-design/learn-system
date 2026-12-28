import { describe, expect, it } from 'vitest'
import { DATALAB_ACTIVITIES, datalabActivitiesForClass } from '../../content/datalab'
import {
  barGeometry,
  describeBars,
  describePie,
  mean,
  mode,
  pieSlices,
  polarPoint,
  range,
} from './charts'

describe('barGeometry', () => {
  it('scales bars to the largest value or a given maximum', () => {
    const data = [
      { label: 'Mon', value: 24 },
      { label: 'Tue', value: 12 },
    ]
    expect(barGeometry(data).map((bar) => bar.fraction)).toEqual([1, 0.5])
    expect(barGeometry(data, 30).map((bar) => bar.fraction)).toEqual([0.8, 0.4])
  })

  it('never divides by zero or goes past full height', () => {
    expect(barGeometry([{ label: 'None', value: 0 }])[0].fraction).toBe(0)
    expect(barGeometry([{ label: 'Big', value: 50 }], 10)[0].fraction).toBe(1)
  })
})

describe('pieSlices', () => {
  it('turns shares into angles that add up to a full circle', () => {
    const slices = pieSlices([
      { label: 'Walk', value: 12 },
      { label: 'Trotro', value: 9 },
      { label: 'Car', value: 5 },
      { label: 'Bicycle', value: 4 },
    ])
    expect(slices).toHaveLength(4)
    expect(slices[0].startAngle).toBe(0)
    expect(slices[0].endAngle).toBeCloseTo(144)
    expect(slices[3].endAngle).toBeCloseTo(360)
    expect(slices[0].fraction).toBeCloseTo(0.4)
  })

  it('returns nothing when there is no data', () => {
    expect(pieSlices([{ label: 'Empty', value: 0 }])).toEqual([])
    expect(pieSlices([])).toEqual([])
  })

  it('places the first point at the top of the circle', () => {
    const top = polarPoint(100, 100, 50, 0)
    expect(top.x).toBeCloseTo(100)
    expect(top.y).toBeCloseTo(50)
    const right = polarPoint(100, 100, 50, 90)
    expect(right.x).toBeCloseTo(150)
    expect(right.y).toBeCloseTo(100)
  })
})

describe('descriptions', () => {
  it('describes a bar chart as text for screen readers', () => {
    expect(
      describeBars(
        [
          { label: 'Week 1', value: 15 },
          { label: 'Week 2', value: 20 },
        ],
        'GH₵',
        'Savings',
      ),
    ).toBe('Savings. Week 1: 15 GH₵, Week 2: 20 GH₵.')
  })

  it('describes a pie chart with counts and percentages', () => {
    const text = describePie(
      [
        { label: 'Walk', value: 12 },
        { label: 'Trotro', value: 9 },
      ],
      'Travel',
    )
    expect(text).toContain('Walk: 12 (57%)')
    expect(text).toContain('Trotro: 9 (43%)')
  })
})

describe('averages', () => {
  it('finds the mean, mode and range', () => {
    const values = [2, 4, 3, 4, 5, 1, 2]
    expect(mean(values)).toBe(3)
    expect(mode(values)).toBe(2)
    expect(range(values)).toBe(4)
  })

  it('handles ties and empty lists', () => {
    expect(mode([3, 3, 1, 1])).toBe(1)
    expect(mode([])).toBeNull()
    expect(mean([])).toBe(0)
    expect(range([])).toBe(0)
  })
})

describe('data lab activities', () => {
  it('keeps B4 to sorting, tallying, tables and bar charts', () => {
    const kinds = datalabActivitiesForClass('B4').map((activity) => activity.kind)
    expect(kinds).toContain('sort')
    expect(kinds).toContain('tally')
    expect(kinds).toContain('bar-build')
    expect(kinds).not.toContain('pie-read')
    expect(kinds).not.toContain('average')
  })

  it('adds pie charts, averages and mode for B7', () => {
    const kinds = datalabActivitiesForClass('B7').map((activity) => activity.kind)
    expect(kinds).toContain('bar-read')
    expect(kinds).toContain('pie-read')
    expect(kinds).toContain('average')
  })

  it('has a unique id for every activity and every question answer is listed', () => {
    const ids = DATALAB_ACTIVITIES.map((activity) => activity.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const activity of DATALAB_ACTIVITIES) {
      expect(activity.context.length).toBeGreaterThan(10)
      if (activity.kind === 'bar-read' || activity.kind === 'pie-read') {
        for (const question of activity.questions) {
          expect(question.answers.length).toBeGreaterThan(0)
          expect(question.explanation.length).toBeGreaterThan(5)
        }
      }
    }
  })

  it('the pie chart data adds up to the 30 learners in the story', () => {
    const pie = DATALAB_ACTIVITIES.find((activity) => activity.kind === 'pie-read')
    if (!pie || pie.kind !== 'pie-read') throw new Error('Missing pie activity')
    const total = pie.data.reduce((sum, datum) => sum + datum.value, 0)
    expect(total).toBe(30)
  })
})
