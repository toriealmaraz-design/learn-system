import type {
  StructuredCourse,
  CourseProgress,
  CourseQuestion,
  CourseAnnouncement,
} from './types'

export type {
  StructuredCourse,
  CourseModule,
  CourseLesson,
  CourseProgress,
  CourseQuestion,
  CourseAnnouncement,
} from './types'

const COURSES_KEY = 'nexuslearn_structured_courses'
const PROGRESS_PREFIX = 'nexuslearn_course_progress_'
const QA_PREFIX = 'nexuslearn_course_qa_'
const ANNOUNCEMENTS_PREFIX = 'nexuslearn_course_announcements_'

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota errors in this phase */
  }
}

export function listStructuredCourses(): StructuredCourse[] {
  return readJson<StructuredCourse[]>(COURSES_KEY, [])
}

export function getStructuredCourse(id: string): StructuredCourse | undefined {
  return listStructuredCourses().find((c) => c.id === id)
}

export function saveStructuredCourse(course: StructuredCourse): void {
  const courses = listStructuredCourses()
  const idx = courses.findIndex((c) => c.id === course.id)
  if (idx >= 0) courses[idx] = course
  else courses.unshift(course)
  writeJson(COURSES_KEY, courses)
}

export function deleteStructuredCourse(id: string): void {
  writeJson(
    COURSES_KEY,
    listStructuredCourses().filter((c) => c.id !== id),
  )
}

export function loadCourseProgress(courseId: string): CourseProgress {
  return readJson<CourseProgress>(PROGRESS_PREFIX + courseId, { completedLessonIds: [] })
}

export function saveCourseProgress(courseId: string, progress: CourseProgress): void {
  writeJson(PROGRESS_PREFIX + courseId, progress)
}

export function loadCourseQuestions(lessonId: string): CourseQuestion[] {
  return readJson<CourseQuestion[]>(QA_PREFIX + lessonId, [])
}

export function saveCourseQuestions(lessonId: string, questions: CourseQuestion[]): void {
  writeJson(QA_PREFIX + lessonId, questions)
}

export function loadCourseAnnouncements(courseId: string): CourseAnnouncement[] {
  return readJson<CourseAnnouncement[]>(ANNOUNCEMENTS_PREFIX + courseId, [])
}

export function saveCourseAnnouncements(courseId: string, items: CourseAnnouncement[]): void {
  writeJson(ANNOUNCEMENTS_PREFIX + courseId, items)
}