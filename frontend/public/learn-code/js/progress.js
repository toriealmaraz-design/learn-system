const PROGRESS_KEY = 'lcf-progress-v1'
const RESUME_KEY = 'lcf-resume-v1'

function readStore(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? null
  } catch {
    return null
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

function allProgress() {
  return readStore(PROGRESS_KEY) ?? {}
}

function lessonKey(moduleId, lessonId) {
  return `${moduleId}/${lessonId}`
}

export function isDone(courseId, moduleId, lessonId) {
  return Boolean(allProgress()[courseId]?.[lessonKey(moduleId, lessonId)])
}

export function markDone(courseId, moduleId, lessonId) {
  const data = allProgress()
  data[courseId] = data[courseId] ?? {}
  data[courseId][lessonKey(moduleId, lessonId)] = new Date().toISOString()
  writeStore(PROGRESS_KEY, data)
}

export function doneCount(courseId) {
  return Object.keys(allProgress()[courseId] ?? {}).length
}

export function courseProgress(course) {
  let total = 0
  let done = 0
  for (const module of course.modules) {
    for (const lesson of module.lessons) {
      total += 1
      if (isDone(course.id, module.id, lesson.id)) done += 1
    }
  }
  return { done, total }
}

export function resetCourse(courseId) {
  const data = allProgress()
  delete data[courseId]
  writeStore(PROGRESS_KEY, data)
}

export function rememberVisit(visit) {
  writeStore(RESUME_KEY, { ...visit, at: new Date().toISOString() })
}

export function lastVisit() {
  return readStore(RESUME_KEY)
}
