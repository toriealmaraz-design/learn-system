export type CourseLessonType = 'VIDEO' | 'TEXT' | 'QUIZ'

export interface CourseQuizQuestion {
  id: string
  question: string
  options: string[]
  answer: number
}

export interface CourseLesson {
  id: string
  title: string
  type: CourseLessonType
  duration?: string
  videoUrl?: string
  content?: string
  quiz?: { questions: CourseQuizQuestion[] }
}

export interface CourseModule {
  id: string
  title: string
  lessons: CourseLesson[]
}

export interface StructuredCourse {
  id: string
  title: string
  description: string
  modules: CourseModule[]
  creatorId?: string
  createdAt: string
}

export interface CourseProgress {
  completedLessonIds: string[]
}

export interface CourseQuestion {
  id: string
  lessonId: string
  author: string
  text: string
  answer?: string
  answeredBy?: string
  createdAt: string
}

export interface CourseAnnouncement {
  id: string
  courseId: string
  title: string
  body: string
  priority: number
  author: string
  createdAt: string
}