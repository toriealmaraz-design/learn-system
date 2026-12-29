import { useState } from 'react'
import { ArrowUp, ArrowDown, ChevronUp, ChevronDown } from 'lucide-react'
import { leaderboard, emptyStates } from '../data/dashboardData'

type SortKey = 'rank' | 'name' | 'course' | 'hour' | 'point'

export function LeaderboardTable() {
  const [sortKey, setSortKey] = useState<SortKey>('rank')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [selected, setSelected] = useState<string | null>(null)

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const rows = [...leaderboard].sort((a, b) => {
    let cmp = 0
    if (sortKey === 'rank') cmp = a.rank - b.rank
    else if (sortKey === 'name') cmp = a.name.localeCompare(b.name)
    else if (sortKey === 'course') cmp = a.course - b.course
    else if (sortKey === 'hour') cmp = a.hour - b.hour
    else if (sortKey === 'point') cmp = parseFloat(a.point) - parseFloat(b.point)
    return sortDir === 'asc' ? cmp : -cmp
  })

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-gray-100 p-6 text-sm text-gray-500">
        {emptyStates.leaderboard}
      </div>
    )
  }

  const SortIcon = sortDir === 'asc' ? ChevronUp : ChevronDown

  function header(label: string, key: SortKey) {
    return (
      <button
        type="button"
        onClick={() => handleSort(key)}
        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-900"
      >
        {label}
        {sortKey === key && <SortIcon size={12} />}
      </button>
    )
  }

  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Leader Board</h2>
        <button type="button" className="text-xs text-orange-500 hover:text-orange-600 font-medium">
          View all
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left">{header('Rank', 'rank')}</th>
              <th className="px-6 py-3 text-left">{header('Name', 'name')}</th>
              <th className="px-6 py-3 text-left">{header('Course', 'course')}</th>
              <th className="px-6 py-3 text-left">{header('Hour', 'hour')}</th>
              <th className="px-6 py-3 text-left">{header('Point', 'point')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row) => (
              <tr
                key={row.name}
                onClick={() => setSelected(row.name)}
                className={[
                  'hover:bg-gray-50 cursor-pointer transition-colors',
                  selected === row.name ? 'bg-orange-50' : '',
                ].join(' ')}
              >
                <td className="px-6 py-3">
                  <span className="inline-flex items-center gap-1.5 tabular-nums font-medium text-gray-900">
                    {row.rank}
                    {row.trend === 'up' ? (
                      <ArrowUp size={12} className="text-emerald-500" />
                    ) : (
                      <ArrowDown size={12} className="text-gray-400" />
                    )}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={row.avatar}
                      alt={row.name}
                      className="h-8 w-8 rounded-full object-cover ring-1 ring-gray-200"
                    />
                    <span className="font-medium text-gray-900">{row.name}</span>
                  </div>
                </td>
                <td className="px-6 py-3 tabular-nums text-gray-700">{row.course}</td>
                <td className="px-6 py-3 tabular-nums text-gray-700">{row.hour}</td>
                <td className="px-6 py-3 tabular-nums font-semibold text-teal-600">{row.point}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
