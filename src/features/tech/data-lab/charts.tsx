import {
  barGeometry,
  describeBars,
  describePie,
  pieSlices,
  polarPoint,
  type ChartDatum,
} from '../../../lib/datalab/charts'

export function BarChart({
  data,
  unit = '',
  title,
  max,
}: {
  data: ChartDatum[]
  unit?: string
  title: string
  max?: number
}) {
  const geometry = barGeometry(data, max)
  const slot = geometry.length > 0 ? 280 / geometry.length : 280

  return (
    <figure className="chart">
      <figcaption className="chart__caption">{title}</figcaption>
      <svg
        viewBox="0 0 320 200"
        className="chart__svg"
        role="img"
        aria-label={describeBars(data, unit, title)}
      >
        <line x1="24" y1="170" x2="312" y2="170" className="chart__axis" />
        {geometry.map((bar, index) => {
          const width = Math.min(44, slot * 0.62)
          const x = 24 + index * slot + (slot - width) / 2
          const height = Math.max(0, Math.round(bar.fraction * 132))
          const y = 170 - height
          return (
            <g key={bar.label}>
              <rect x={x} y={y} width={width} height={height} rx="4" className="chart__bar" />
              <text x={x + width / 2} y={y - 5} textAnchor="middle" className="chart__value">
                {bar.value}
              </text>
              <text x={x + width / 2} y={186} textAnchor="middle" className="chart__label">
                {bar.label}
              </text>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}

export function PieChart({ data, title }: { data: ChartDatum[]; title: string }) {
  const slices = pieSlices(data)
  const total = data.reduce((sum, datum) => sum + datum.value, 0)

  return (
    <figure className="chart">
      <figcaption className="chart__caption">{title}</figcaption>
      <div className="chart__pie-wrap">
        <svg
          viewBox="0 0 200 200"
          className="chart__svg chart__svg--pie"
          role="img"
          aria-label={describePie(data, title)}
        >
          {slices.length === 1 ? (
            <circle cx="100" cy="100" r="78" className="chart__slice chart__slice--0" />
          ) : (
            slices.map((slice, index) => {
              const start = polarPoint(100, 100, 78, slice.startAngle)
              const end = polarPoint(100, 100, 78, slice.endAngle)
              const largeArc = slice.endAngle - slice.startAngle > 180 ? 1 : 0
              const path = `M 100 100 L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A 78 78 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`
              return (
                <path
                  key={slice.label}
                  d={path}
                  className={`chart__slice chart__slice--${index % 4}`}
                />
              )
            })
          )}
        </svg>
        <ul className="chart__legend" aria-label="Chart legend">
          {slices.map((slice, index) => (
            <li key={slice.label} className="chart__legend-item">
              <span className={`chart__swatch chart__swatch--${index % 4}`} aria-hidden="true" />
              <span className="chart__legend-label">{slice.label}</span>
              <span className="chart__legend-value">
                {slice.value} ({total > 0 ? Math.round(slice.fraction * 100) : 0}%)
              </span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}

export function DataTable({
  data,
  unit = '',
  caption,
  labelHeading = 'Category',
  valueHeading = 'Number',
}: {
  data: ChartDatum[]
  unit?: string
  caption: string
  labelHeading?: string
  valueHeading?: string
}) {
  return (
    <table className="data-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{labelHeading}</th>
          <th scope="col">{valueHeading}</th>
        </tr>
      </thead>
      <tbody>
        {data.map((datum) => (
          <tr key={datum.label}>
            <th scope="row">{datum.label}</th>
            <td>
              {datum.value}
              {unit ? ` ${unit}` : ''}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Tally marks: groups of five (four sticks and a slash). */
export function TallyMarks({ count, label }: { count: number; label: string }) {
  const groups = Math.floor(count / 5)
  const singles = count % 5
  const width = Math.max(30, groups * 40 + singles * 9 + 10)

  const marks = []
  for (let group = 0; group < groups; group += 1) {
    const offset = group * 40 + 6
    marks.push(
      <g key={`group-${group}`}>
        {[0, 1, 2, 3].map((index) => (
          <line
            key={index}
            x1={offset + index * 7}
            y1="8"
            x2={offset + index * 7}
            y2="34"
            className="tally__mark"
          />
        ))}
        <line x1={offset - 4} y1="29" x2={offset + 27} y2="13" className="tally__mark tally__mark--slash" />
      </g>,
    )
  }
  for (let index = 0; index < singles; index += 1) {
    const x = groups * 40 + 6 + index * 9
    marks.push(<line key={`single-${index}`} x1={x} y1="8" x2={x} y2="34" className="tally__mark" />)
  }

  return (
    <svg
      viewBox={`0 0 ${width} 42`}
      className="tally"
      style={{ width: `${Math.min(240, width * 2)}px` }}
      role="img"
      aria-label={`Tally marks for ${label}`}
    >
      {marks}
    </svg>
  )
}
