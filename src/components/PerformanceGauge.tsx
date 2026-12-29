import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  performanceOptions,
  performanceByTimeframe,
  performanceBadge,
  emptyStates,
} from '../data/dashboardData'
import type { PerformanceTimeframe } from '../data/dashboardData'

function polar(pct: number, r: number) {
  const angle = Math.PI * (1 - pct)
  return {
    x: 100 + r * Math.cos(angle),
    y: 100 - r * Math.sin(angle),
  }
}

export function PerformanceGauge() {
  const [timeframe, setTimeframe] = useState<PerformanceTimeframe>('Monthly')
  const [open, setOpen] = useState(false)
  const readout = performanceByTimeframe[timeframe]
  const score = parseFloat(readout.value)
  const pct = Math.min(1, Math.max(0, score / 10))

  const needle = polar(pct, 70)
  const arcLength = Math.PI * 80 // semicircle circumference half
  const dash = arcLength * pct

  if (!readout) {
    return (
      <div className="rounded-2xl bg-white border border-gray-100 p-6 text-sm text-gray-500">
        {emptyStates.chart}
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-teal-50 text-teal-600 px-2.5 py-1 text-xs font-semibold">
            {performanceBadge}
          </span>
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            {timeframe} <ChevronDown size={14} />
          </button>
          {open && (
            <ul className="absolute right-0 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg z-20 overflow-hidden">
              {performanceOptions.map((opt) => (
                <li key={opt}>
                  <button
                    type="button"
                    onClick={() => {
                      setTimeframe(opt)
                      setOpen(false)
                    }}
                    className={[
                      'w-full text-left px-3 py-2 text-xs hover:bg-gray-50',
                      opt === timeframe ? 'font-semibold text-gray-900' : 'text-gray-600',
                    ].join(' ')}
                  >
                    {opt}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <h2 className="text-base font-semibold text-gray-900 mb-2">Performance</h2>

      <div className="flex justify-center">
        <svg viewBox="0 0 200 120" className="w-full max-w-[260px]" role="img" aria-label={`Performance ${readout.value}`}>
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          {/* background arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* foreground arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${arcLength}`}
          />
          {/* needle */}
          <line
            x1="100"
            y1="100"
            x2={needle.x}
            y2={needle.y}
            stroke="#18181B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="100" cy="100" r="6" fill="#18181B" />
        </svg>
      </div>

      <div className="text-center mt-2">
        <p className="text-xs text-gray-500">{readout.label}</p>
        <p className="text-2xl font-bold text-gray-900 tabular-nums">{readout.value}</p>
      </div>
    </div>
  )
}
