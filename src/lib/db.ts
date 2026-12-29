import Dexie, { type EntityTable } from 'dexie'
import type { ClassId, Lesson, LessonStatus } from '../content/schema'

export type AccountType = 'student' | 'instructor' | 'admin'

export interface Profile {
  id: string
  nickname: string
  avatarId: string
  classId: ClassId
  createdAt: string
  accountType: AccountType
}

export interface SessionOutcome {
  exerciseId: string
  /** Result of the most recent check. */
  correct: boolean
  /** Whether the very first try was correct. */
  firstTryCorrect: boolean
  /** Number of checks made so far in this attempt. */
  tries: number
}

export interface LessonProgress {
  id: string
  profileId: string
  lessonId: string
  completed: boolean
  mastered: boolean
  /** Best first-try score, 0-100. */
  firstTryScore: number
  completedOn: string | null
  masteredOn: string | null
  lastPlayedOn: string | null
  /** Where the learner stopped in the current attempt. */
  lastSectionIndex: number
  lastExerciseIndex: number
  /** Whether the last session reached the end screen. */
  finished: boolean
  /** Final outcome per exercise in the attempt that is in progress. */
  sessionOutcomes: Record<string, SessionOutcome>
  updatedAt: string
}

export interface AttemptRecord {
  id: string
  profileId: string
  lessonId: string
  sectionId: string
  exerciseId: string
  exerciseType: string
  correct: boolean
  /** Try number for this exercise inside the current attempt (1 = first try). */
  tries: number
  firstTry: boolean
  timeMs: number
  at: string
}

export interface ReviewCard {
  id: string
  profileId: string
  lessonId: string
  sectionId: string
  exerciseId: string
  box: number
  dueAt: string
  addedAt: string
  lastReviewedAt: string | null
}

export interface DayActivity {
  id: string
  profileId: string
  date: string
  lessonsCompleted: number
  sessions: number
  reviewAnswered: number
  reviewCorrect: number
  xp: number
  activeMs: number
}

export interface BadgeRecord {
  id: string
  profileId: string
  badgeId: string
  awardedAt: string
}

export interface SettingRecord {
  key: string
  value: unknown
}

export interface CustomLesson {
  id: string
  lesson: Lesson
  createdAt: string
  updatedAt: string
}

export interface StatusOverride {
  id: string
  status: LessonStatus
}

export interface TypingProgress {
  id: string
  profileId: string
  stageId: string
  bestAccuracy: number
  bestWpm: number
  attempts: number
  passed: boolean
  updatedAt: string
}

export interface CodingProgress {
  id: string
  profileId: string
  challengeId: string
  passed: boolean
  code: string
  updatedAt: string
}

export interface DataLabProgress {
  id: string
  profileId: string
  activityId: string
  done: boolean
  updatedAt: string
}

export interface SurveyRecord {
  id: string
  profileId: string
  question: string
  options: { label: string; count: number }[]
  updatedAt: string
}

export type MaterialFormat = 'text' | 'markdown' | 'html' | 'pdf' | 'pasted'

/** Reading material uploaded in the parent area, kept so lessons can be drafted from it again. */
export interface MaterialRecord {
  id: string
  title: string
  fileName: string
  format: MaterialFormat
  text: string
  wordCount: number
  createdAt: string
  updatedAt: string
}

/** A learner's own course material (notes, readings) used to ground the AI tutor. */
export interface CourseRecord {
  id: string
  profileId: string
  title: string
  text: string
  wordCount: number
  createdAt: string
  updatedAt: string
}

/** A lesson a parent asked a child to do, optionally with a due date and a short note. */
export interface AssignmentRecord {
  id: string
  childProfileId: string
  lessonId: string
  dueDate: string | null
  note: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export const db = new Dexie('study-portal') as Dexie & {
  profiles: EntityTable<Profile, 'id'>
  progress: EntityTable<LessonProgress, 'id'>
  attempts: EntityTable<AttemptRecord, 'id'>
  review: EntityTable<ReviewCard, 'id'>
  activity: EntityTable<DayActivity, 'id'>
  badges: EntityTable<BadgeRecord, 'id'>
  settings: EntityTable<SettingRecord, 'key'>
  customLessons: EntityTable<CustomLesson, 'id'>
  statusOverrides: EntityTable<StatusOverride, 'id'>
  typing: EntityTable<TypingProgress, 'id'>
  coding: EntityTable<CodingProgress, 'id'>
  datalab: EntityTable<DataLabProgress, 'id'>
  surveys: EntityTable<SurveyRecord, 'id'>
  materials: EntityTable<MaterialRecord, 'id'>
  assignments: EntityTable<AssignmentRecord, 'id'>
  courses: EntityTable<CourseRecord, 'id'>
}

db.version(1).stores({
  profiles: 'id, createdAt',
  progress: 'id, profileId, lessonId, [profileId+lessonId]',
  attempts: 'id, profileId, lessonId, at',
  review: 'id, profileId, dueAt, [profileId+dueAt]',
  activity: 'id, profileId, date, [profileId+date]',
  badges: 'id, profileId',
  settings: 'key',
  customLessons: 'id, updatedAt',
  statusOverrides: 'id',
  typing: 'id, profileId',
  coding: 'id, profileId',
  datalab: 'id, profileId',
  surveys: 'id, profileId',
})

db.version(2).stores({
  materials: 'id, updatedAt',
})

db.version(3).stores({
  assignments: 'id, childProfileId, dueDate, lessonId',
})

db.version(4).stores({
  courses: 'id, profileId, updatedAt',
})

export function progressId(profileId: string, lessonId: string): string {
  return `${profileId}:${lessonId}`
}

export function cardId(profileId: string, lessonId: string, exerciseId: string): string {
  return `${profileId}:${lessonId}:${exerciseId}`
}

export function dayId(profileId: string, date: string): string {
  return `${profileId}:${date}`
}
