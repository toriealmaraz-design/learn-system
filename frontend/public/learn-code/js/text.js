export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function lessonCount(course) {
  return course.modules.reduce((sum, module) => sum + module.lessons.length, 0)
}

export function courseHours(course) {
  const minutes = course.modules
    .flatMap(module => module.lessons)
    .reduce((sum, lesson) => sum + (lesson.minutes ?? 10), 0)
  return Math.max(1, Math.round(minutes / 60))
}
