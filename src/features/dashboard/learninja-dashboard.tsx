import { useMemo, useState } from 'react'
import { Sidebar } from '../../components/Sidebar'
import { TopBar } from '../../components/TopBar'
import { CourseCardsRow } from '../../components/CourseCardsRow'
import { HoursSpentChart } from '../../components/HoursSpentChart'
import { PerformanceGauge } from '../../components/PerformanceGauge'
import { LeaderboardTable } from '../../components/LeaderboardTable'
import { ProfileRail } from '../../components/ProfileRail'
import '../../styles/dashboard.css'
import { courseCards } from '../../data/dashboardData'
import type { CourseCard } from '../../data/dashboardData'

export function LearninjaDashboard() {
  const [activeNav, setActiveNav] = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedCourse, setSelectedCourse] = useState<CourseCard | null>(null)

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return courseCards
    return courseCards.filter((c) => c.title.toLowerCase().includes(q))
  }, [query])

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-gray-900">
      <Sidebar
        active={activeNav}
        onChange={setActiveNav}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
      />

      <div
        className={`transition-all duration-200 ${collapsed ? 'lg:pl-[72px]' : 'lg:pl-[220px]'}`}
      >
        <div className="hidden xl:block fixed top-0 right-0 h-screen w-[300px] border-l border-gray-100 bg-white overflow-y-auto z-20">
          <div className="p-5">
            <ProfileRail />
          </div>
        </div>

        <main
          className="px-6 py-6 xl:mr-[300px] min-h-screen"
          id="main"
        >
          <TopBar
            query={query}
            onQueryChange={setQuery}
            onClear={() => setQuery('')}
            resultCount={query ? filteredCourses.length : undefined}
          />

          <div className="mt-8 space-y-6">
            <CourseCardsRow courses={filteredCourses} onSelect={setSelectedCourse} />

            {selectedCourse && (
              <div className="rounded-2xl border border-gray-200 bg-white p-4 text-sm text-gray-600">
                Selected course: <span className="font-semibold text-gray-900">{selectedCourse.title}</span>
              </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <HoursSpentChart />
              <PerformanceGauge />
            </div>

            <LeaderboardTable />

            {/* Mobile/tablet right rail */}
            <div className="xl:hidden">
              <ProfileRail />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
