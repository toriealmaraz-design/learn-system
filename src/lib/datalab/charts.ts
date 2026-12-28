/** Chart maths and text descriptions. The chart components and their tests share these helpers. */

export interface ChartDatum {
  label: string
  value: number
}

export interface BarGeometry {
  label: string
  value: number
  /** Fraction of the maximum bar height, 0..1. */
  fraction: number
}

export function barGeometry(data: ChartDatum[], max?: number): BarGeometry[] {
  const largest = Math.max(1, ...data.map((datum) => datum.value))
  const scale = max && max > 0 ? max : largest
  return data.map((datum) => ({
    label: datum.label,
    value: datum.value,
    fraction: Math.min(1, Math.max(0, datum.value / scale)),
  }))
}

export interface PieSlice {
  label: string
  value: number
  fraction: number
  /** Degrees, clockwise from the top (12 o'clock). */
  startAngle: number
  endAngle: number
}

export function pieSlices(data: ChartDatum[]): PieSlice[] {
  const total = data.reduce((sum, datum) => sum + Math.max(0, datum.value), 0)
  if (total <= 0) return []
  let cursor = 0
  return data.map((datum) => {
    const value = Math.max(0, datum.value)
    const fraction = value / total
    const startAngle = cursor
    const endAngle = cursor + fraction * 360
    cursor = endAngle
    return { label: datum.label, value, fraction, startAngle, endAngle }
  })
}

/** Point on a circle for a given angle in degrees, clockwise from the top. */
export function polarPoint(cx: number, cy: number, radius: number, angleDegrees: number) {
  const radians = ((angleDegrees - 90) * Math.PI) / 180
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) }
}

export function describeBars(data: ChartDatum[], unit = '', title = 'Bar chart'): string {
  const parts = data.map((datum) => `${datum.label}: ${datum.value}${unit ? ` ${unit}` : ''}`)
  return `${title}. ${parts.join(', ')}.`
}

export function describePie(data: ChartDatum[], title = 'Pie chart'): string {
  const total = data.reduce((sum, datum) => sum + datum.value, 0)
  const parts = data.map(
    (datum) => `${datum.label}: ${datum.value} (${total > 0 ? Math.round((datum.value / total) * 100) : 0}%)`,
  )
  return `${title}. ${parts.join(', ')}.`
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export function mode(values: number[]): number | null {
  if (values.length === 0) return null
  const counts = new Map<number, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  let bestValue: number | null = null
  let bestCount = 0
  for (const [value, count] of counts) {
    if (count > bestCount || (count === bestCount && bestValue !== null && value < bestValue)) {
      bestValue = value
      bestCount = count
    }
  }
  return bestValue
}

export function range(values: number[]): number {
  if (values.length === 0) return 0
  return Math.max(...values) - Math.min(...values)
}
