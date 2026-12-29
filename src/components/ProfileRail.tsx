import { useState } from 'react'
import { Edit2, ChevronLeft, ChevronRight, Plus, Check } from 'lucide-react'
import { profile, calendar, todoList, emptyStates } from '../data/dashboardData'
import type { Task } from '../data/dashboardData'

const months = ['November 2021', 'December 2021', 'January 2022']

function daysInMonth(monthIndex: number): number {
  // monthIndex 0 = Nov 2021
  const base = new Date(2021, 10 + monthIndex, 1)
  return new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate()
}

export function ProfileRail() {
  const [taskState, setTaskState] = useState<Task[]>(todoList)
  const [selectedDay, setSelectedDay] = useState(calendar.selectedDay)
  const [monthIndex, setMonthIndex] = useState(1)
  const [editOpen, setEditOpen] = useState(false)

  const daysCount = daysInMonth(monthIndex)
  const firstDayOffset = (monthIndex + 3) % 7 // arbitrary offset for grid

  function toggleTask(taskId: string) {
    setTaskState((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    )
  }

  function toggleSubtask(taskId: string, subId: string) {
    setTaskState((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)),
            }
          : t,
      ),
    )
  }

  const ringCircumference = 2 * Math.PI * 46
  const ringOffset = ringCircumference * (1 - profile.progress)

  return (
    <div className="space-y-4">
      {/* Profile card */}
      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Profile</h2>
          <button
            type="button"
            onClick={() => setEditOpen((v) => !v)}
            aria-label="Edit profile"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
          >
            <Edit2 size={16} />
          </button>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="relative h-28 w-28">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="46" fill="none" stroke="#F1F5F9" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="#14B8A6"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <img
              src={profile.avatar}
              alt={profile.name}
              className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] rounded-full object-cover grayscale"
            />
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="font-semibold text-gray-900">{profile.name}</span>
            {profile.verified && (
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check size={10} strokeWidth={3} />
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500">{profile.role}</p>
        </div>

        {editOpen && (
          <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50 p-3 text-xs text-gray-600">
            Inline edit mode: update name, avatar and role here.
          </div>
        )}
      </div>

      {/* Calendar */}
      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900">Calendar</h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMonthIndex((i) => Math.max(0, i - 1))}
              aria-label="Previous month"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs font-medium text-gray-700 tabular-nums min-w-[110px] text-center">
              {months[monthIndex]}
            </span>
            <button
              type="button"
              onClick={() => setMonthIndex((i) => Math.min(months.length - 1, i + 1))}
              aria-label="Next month"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-400 mb-1">
          {calendar.weekdays.map((w, i) => (
            <span key={i} className="py-1 font-medium">{w}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayOffset }).map((_, i) => (
            <span key={`e-${i}`} />
          ))}
          {Array.from({ length: daysCount }).map((_, i) => {
            const day = i + 1
            const isSelected = day === selectedDay
            const isEvent = calendar.eventDays.includes(day)
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={[
                  'h-8 rounded-lg text-xs tabular-nums transition-colors',
                  isSelected
                    ? 'bg-gray-900 text-white font-semibold'
                    : isEvent
                      ? 'bg-teal-50 text-teal-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-100',
                ].join(' ')}
              >
                {day}
              </button>
            )
          })}
        </div>
      </div>

      {/* To Do List */}
      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900">To Do List</h2>
          <button
            type="button"
            aria-label="Add task"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
          >
            <Plus size={16} />
          </button>
        </div>

        {taskState.length === 0 ? (
          <p className="text-sm text-gray-500">{emptyStates.todo}</p>
        ) : (
          <ul className="space-y-3">
            {taskState.map((task) => (
              <li key={task.id} className="space-y-2">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task.id)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={[
                        'text-sm font-medium',
                        task.done ? 'line-through text-gray-400' : 'text-gray-900',
                      ].join(' ')}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-gray-500 tabular-nums">
                      {task.category} · {task.time}
                    </p>
                  </div>
                </label>
                {task.subtasks.length > 0 && (
                  <ul className="ml-6 space-y-1.5">
                    {task.subtasks.map((sub) => (
                      <li key={sub.id}>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sub.done}
                            onChange={() => toggleSubtask(task.id, sub.id)}
                            className="h-3.5 w-3.5 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                          />
                          <span
                            className={[
                              'text-xs',
                              sub.done ? 'line-through text-gray-400' : 'text-gray-700',
                            ].join(' ')}
                          >
                            {sub.title}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
