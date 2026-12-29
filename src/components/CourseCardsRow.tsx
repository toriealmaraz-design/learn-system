import { BookOpen, CheckSquare, Users } from 'lucide-react'
import { Code2, PenTool, Activity } from 'lucide-react'
import { courseCards, emptyStates } from '../data/dashboardData'
import type { CourseCard } from '../data/dashboardData'

const courseIconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  'code-2': Code2,
  'pen-tool': PenTool,
  activity: Activity,
}

type CourseCardsRowProps = {
  courses?: CourseCard[]
  onSelect?: (course: CourseCard) => void
}

const metricIcons = [BookOpen, CheckSquare, Users]

export function CourseCardsRow({ courses = courseCards, onSelect }: CourseCardsRowProps) {
  if (courses.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        {emptyStates.search}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {courses.map((course) => {
        const Icon = courseIconMap[course.icon] ?? Code2
        return (
          <button
            key={course.title}
            type="button"
            onClick={() => onSelect?.(course)}
            className="group text-left rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
            style={{ backgroundColor: course.tint }}
          >
            <div className="flex items-start justify-between">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm text-gray-700">
                <Icon size={20} />
              </span>
            </div>
            <h3 className="mt-4 text-base font-semibold text-gray-900">{course.title}</h3>
            <div className="mt-4 flex items-center gap-4 rounded-xl bg-white/70 px-3 py-2">
              {course.metrics.map((value, idx) => {
                const MIcon = metricIcons[idx]
                return (
                  <div key={idx} className="flex items-center gap-1.5 text-gray-700">
                    <MIcon size={14} className="text-gray-500" />
                    <span className="text-sm font-semibold tabular-nums">{value}</span>
                  </div>
                )
              })}
            </div>
          </button>
        )
      })}
    </div>
  )
}
