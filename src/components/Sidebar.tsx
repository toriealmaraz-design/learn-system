import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Folder,
  Mail,
  Settings,
  Box,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react'
import { navItems, brand } from '../data/dashboardData'

const iconMap: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  'layout-dashboard': LayoutDashboard,
  'clipboard-list': ClipboardList,
  'bar-chart-3': BarChart3,
  folder: Folder,
  mail: Mail,
  settings: Settings,
}

type SidebarProps = {
  active: string
  onChange: (id: string) => void
  collapsed: boolean
  onCollapsedChange: (v: boolean) => void
}

export function Sidebar({ active, onChange, collapsed, onCollapsedChange }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className="lg:hidden fixed top-4 left-4 z-50 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-gray-200 shadow-sm"
        aria-label="Open navigation"
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={20} />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          'fixed top-0 left-0 z-50 h-screen bg-white border-r border-gray-100 flex flex-col transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-[220px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        <div className="flex items-center justify-between px-4 py-5">
          <Link to="/" className="flex items-center gap-2 min-w-0" aria-label={brand.name}>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-sm">
              <Box size={18} />
            </span>
            {!collapsed && (
              <span className="text-lg font-bold text-gray-900 truncate">
                Learn<span className="text-orange-500">inja</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => onCollapsedChange(!collapsed)}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          <button
            type="button"
            className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = iconMap[item.icon] ?? LayoutDashboard
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChange(item.id)
                  setMobileOpen(false)
                }}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900',
                  isActive
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                ].join(' ')}
              >
                <Icon size={18} strokeWidth={2} />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && item.badge && item.badge > 0 ? (
                  <span
                    className={[
                      'ml-auto inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums',
                      isActive ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-600',
                    ].join(' ')}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100">
          {!collapsed && <p className="text-xs text-gray-400 tabular-nums">v1.0.0</p>}
        </div>
      </aside>
    </>
  )
}
