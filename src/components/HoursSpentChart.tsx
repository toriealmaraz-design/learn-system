import { useState } from 'react'
import { hoursSpent, hoursMax, hoursStep, emptyStates } from '../data/dashboardData'

type SeriesKey = 'study' | 'exams'

const seriesConfig: Record<SeriesKey, { label: string; color: string; swatch: string }> = {
  study: { label: 'Study', color: '#F97316', swatch: '#FF8A4C' },
  exams: { label: 'Exams', color: '#FCECE2', swatch: '#FCECE2' },
}

export function HoursSpentChart() {
  const [visible, setVisible] = useState<Record<SeriesKey, boolean>>({ study: true, exams: true })
  const [active, setActive] = useState<string | null>(null)

  const data = hoursSpent
  const ticks = Array.from({ length: hoursMax / hoursStep + 1 }, (_, i) => hoursMax - i * hoursStep)

  function toggle(key: SeriesKey) {
    setVisible((v) => ({ ...v, [key]: !v[key] }))
  }

  if (data.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-gray-100 p-6 text-sm text-gray-500">
        {emptyStates.chart}
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-900">Hours Spent</h2>
        <div className="flex items-center gap-4 text-xs">
          {(Object.keys(seriesConfig) as SeriesKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              className={[
                'inline-flex items-center gap-2 rounded-full px-2 py-1 transition-opacity',
                visible[key] ? 'opacity-100' : 'opacity-40',
              ].join(' ')}
              aria-pressed={visible[key]}
            >
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: seriesConfig[key].swatch }} />
              <span className="text-gray-600">{seriesConfig[key].label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative pl-10">
        {/* y-axis labels */}
        <div className="absolute left-0 top-0 bottom-6 w-9 flex flex-col justify-between text-xs text-gray-400 tabular-nums">
          {ticks.map((t) => (
            <span key={t} className="text-right">{t} Hr</span>
          ))}
        </div>

        {/* plot area */}
        <div className="relative h-56 border-l border-b border-gray-100">
          {/* dashed gridlines */}
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute left-0 right-0 border-t border-dashed border-gray-100"
              style={{ top: `${((hoursMax - t) / hoursMax) * 100}%` }}
            />
          ))}

          <div className="absolute inset-0 flex items-end justify-around px-2 pb-0">
            {data.map((d) => {
              const isActiveMonth = active === d.month
              return (
                <div
                  key={d.month}
                  className="relative flex flex-col items-center gap-1 w-full max-w-[72px]"
                  onMouseEnter={() => setActive(d.month)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(d.month)}
                  onBlur={() => setActive(null)}
                  tabIndex={0}
                >
                  <div className="relative w-full h-56 flex items-end justify-center gap-1">
                    {visible.study && (
                      <div
                        className="w-3 rounded-t-md transition-all"
                        style={{
                          height: `${(d.study / hoursMax) * 100}%`,
                          backgroundColor: seriesConfig.study.color,
                          minHeight: 4,
                        }}
                      />
                    )}
                    {visible.exams && (
                      <div
                        className="w-3 rounded-t-md transition-all"
                        style={{
                          height: `${(d.exams / hoursMax) * 100}%`,
                          backgroundColor: seriesConfig.exams.color,
                          minHeight: 4,
                        }}
                      />
                    )}
                  </div>

                  {isActiveMonth && (
                    <div className="absolute -top-14 left-1/2 -translate-x-1/2 z-10 rounded-xl bg-gray-900 text-white px-3 py-2 text-xs shadow-lg whitespace-nowrap">
                      <div className="font-semibold tabular-nums">{d.study} Hr</div>
                      <div className="text-gray-300 tabular-nums">{d.exams} Hr</div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* x-axis labels */}
        <div className="flex justify-around mt-2 text-xs text-gray-400">
          {data.map((d) => (
            <span key={d.month} className="tabular-nums">{d.month}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
