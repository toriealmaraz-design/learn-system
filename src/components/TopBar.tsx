import { useState } from 'react'
import { Search, Bell, X, CheckCheck } from 'lucide-react'
import { greeting, search as searchData, notifications } from '../data/dashboardData'

type TopBarProps = {
  query: string
  onQueryChange: (value: string) => void
  onClear: () => void
  resultCount?: number
}

export function TopBar({ query, onQueryChange, onClear, resultCount }: TopBarProps) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [items, setItems] = useState(notifications)

  const unreadCount = items.filter((n) => n.unread).length

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
          {greeting.title} <span aria-hidden="true">{greeting.emoji}</span>
        </h1>
        <p className="text-sm text-gray-500">{greeting.subtitle}</p>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto">
        <div className="relative flex-1 md:w-80">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={searchData.placeholder}
            className="w-full rounded-full border border-gray-200 bg-white pl-10 pr-10 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-orange-300 tabular-nums"
            aria-label="Search courses"
          />
          {query && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              <X size={16} />
            </button>
          )}
          {query && typeof resultCount === 'number' && (
            <span className="absolute -bottom-5 left-3 text-xs text-gray-400 tabular-nums">
              {resultCount} result{resultCount === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-gray-200 bg-white shadow-lg z-30 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-900">Notifications</span>
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-xs text-orange-500 hover:text-orange-600 inline-flex items-center gap-1"
                >
                  <CheckCheck size={14} /> Mark all read
                </button>
              </div>
              <ul className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                {items.map((n) => (
                  <li key={n.id} className="px-4 py-3">
                    <div className="flex items-start gap-2">
                      <span
                        className={[
                          'mt-1.5 h-2 w-2 rounded-full shrink-0',
                          n.unread ? 'bg-rose-500' : 'bg-gray-300',
                        ].join(' ')}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900">{n.title}</p>
                        <p className="text-xs text-gray-500">{n.body}</p>
                        <p className="text-xs text-gray-400 mt-1 tabular-nums">{n.time}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
