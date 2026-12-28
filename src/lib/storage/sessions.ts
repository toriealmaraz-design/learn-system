import type { Exercise, Lesson } from '../../content/schema'
import { todayKey } from '../dates'
import { cardId, db, progressId, type LessonProgress } from '../db'
import { scheduleCard } from '../learning/leitner'
import { summariseLesson, xpForLesson, type LessonResult } from '../learning/mastery'
import { newId } from '../shuffle'
import { addActivity, awardBadges } from './activity'

export function emptyProgress(profileId: string, lessonId: string): LessonProgress {
  return {
    id: progressId(profileId, lessonId),
    profileId,
    lessonId,
    completed: false,
    mastered: false,
    firstTryScore: 0,
    completedOn: null,
    masteredOn: null,
    lastPlayedOn: null,
    lastSectionIndex: 0,
    lastExerciseIndex: 0,
    finished: false,
    sessionOutcomes: {},
    updatedAt: new Date().toISOString(),
  }
}

export async function ensureProgress(profileId: string, lessonId: string): Promise<LessonProgress> {
  const id = progressId(profileId, lessonId)
  const existing = await db.progress.get(id)
  if (existing) return existing
  const fresh = emptyProgress(profileId, lessonId)
  await db.progress.put(fresh)
  return fresh
}

export async function getLessonProgress(
  profileId: string,
  lessonId: string,
): Promise<LessonProgress | undefined> {
  return db.progress.get(progressId(profileId, lessonId))
}

export interface RecordAttemptInput {
  profileId: string
  lessonId: string
  sectionId: string
  exerciseId: string
  exerciseType: Exercise['type']
  correct: boolean
  /** Try number for this exercise in the current attempt (1 = first try). */
  tries: number
  timeMs: number
  sectionIndex: number
  exerciseIndex: number
}

/** Records one checked answer and keeps the in-progress attempt up to date. */
export async function recordExerciseAttempt(input: RecordAttemptInput): Promise<void> {
  const now = new Date().toISOString()
  const today = todayKey()
  const progress = await ensureProgress(input.profileId, input.lessonId)
  const previous = progress.sessionOutcomes[input.exerciseId]
  const firstTryCorrect =
    input.tries === 1 ? input.correct : (previous?.firstTryCorrect ?? false)

  const sessionOutcomes = {
    ...progress.sessionOutcomes,
    [input.exerciseId]: {
      exerciseId: input.exerciseId,
      correct: input.correct,
      firstTryCorrect,
      tries: input.tries,
    },
  }

  await db.transaction('rw', db.progress, db.attempts, async () => {
    await db.attempts.add({
      id: newId(),
      profileId: input.profileId,
      lessonId: input.lessonId,
      sectionId: input.sectionId,
      exerciseId: input.exerciseId,
      exerciseType: input.exerciseType,
      correct: input.correct,
      tries: input.tries,
      firstTry: input.tries === 1,
      timeMs: Math.max(0, Math.round(input.timeMs)),
      at: now,
    })
    await db.progress.put({
      ...progress,
      sessionOutcomes,
      lastSectionIndex: input.sectionIndex,
      lastExerciseIndex: input.exerciseIndex,
      lastPlayedOn: today,
      finished: false,
      updatedAt: now,
    })
  })
}

export async function saveResumePosition(
  profileId: string,
  lessonId: string,
  sectionIndex: number,
  exerciseIndex: number,
): Promise<void> {
  const progress = await ensureProgress(profileId, lessonId)
  await db.progress.put({
    ...progress,
    lastSectionIndex: sectionIndex,
    lastExerciseIndex: exerciseIndex,
    finished: false,
    updatedAt: new Date().toISOString(),
  })
}

/** Clears the in-progress attempt so the learner can start the lesson again from the top. */
export async function restartLessonAttempt(profileId: string, lessonId: string): Promise<void> {
  const progress = await ensureProgress(profileId, lessonId)
  await db.progress.put({
    ...progress,
    sessionOutcomes: {},
    lastSectionIndex: 0,
    lastExerciseIndex: 0,
    finished: false,
    updatedAt: new Date().toISOString(),
  })
}

export interface SessionSummary {
  result: LessonResult
  xp: number
  reasons: string[]
  newBadges: string[]
  missedExerciseIds: string[]
  completedNow: boolean
  masteredNow: boolean
}

/**
 * Called when every exercise of a lesson has been attempted.
 * Updates mastery, XP, review cards, daily activity and badges in one transaction.
 */
export async function completeLessonAttempt(
  profileId: string,
  lesson: Lesson,
  elapsedMs = 0,
): Promise<SessionSummary> {
  const today = todayKey()
  const now = new Date().toISOString()

  const summary = await db.transaction(
    'rw',
    [db.progress, db.review, db.activity],
    async () => {
      const id = progressId(profileId, lesson.id)
      const previous = (await db.progress.get(id)) ?? emptyProgress(profileId, lesson.id)
      const outcomes = Object.values(previous.sessionOutcomes)
      const result = summariseLesson(lesson.exercises.length, outcomes)
      const award = result.completed
        ? xpForLesson(
            {
              completed: previous.completed,
              mastered: previous.mastered,
              firstTryScore: previous.firstTryScore,
            },
            result,
          )
        : { xp: 0, reasons: [] }

      await db.progress.put({
        ...previous,
        completed: previous.completed || result.completed,
        mastered: previous.mastered || result.mastered,
        firstTryScore: Math.max(previous.firstTryScore, result.firstTryScore),
        completedOn: previous.completedOn ?? (result.completed ? today : null),
        masteredOn: previous.masteredOn ?? (result.mastered ? today : null),
        lastPlayedOn: today,
        lastSectionIndex: 0,
        lastExerciseIndex: 0,
        finished: result.completed,
        sessionOutcomes: {},
        updatedAt: now,
      })

      for (const outcome of outcomes) {
        const exercise = lesson.exercises.find((candidate) => candidate.id === outcome.exerciseId)
        if (!exercise) continue
        const key = cardId(profileId, lesson.id, exercise.id)
        const existing = await db.review.get(key)

        if (outcome.firstTryCorrect) {
          if (!existing) continue
          const next = scheduleCard(existing.box, true, today)
          await db.review.put({ ...existing, box: next.box, dueAt: next.dueAt })
          continue
        }

        // Missed on the first try: the question goes into (or back to) box 1.
        const next = existing ? scheduleCard(existing.box, false, today) : scheduleCard(null, false, today)
        await db.review.put({
          id: key,
          profileId,
          lessonId: lesson.id,
          sectionId: exercise.sectionId,
          exerciseId: exercise.id,
          box: next.box,
          dueAt: next.dueAt,
          addedAt: existing?.addedAt ?? now,
          lastReviewedAt: existing?.lastReviewedAt ?? null,
        })
      }

      await addActivity(
        profileId,
        {
          lessonsCompleted: result.completed && !previous.completed ? 1 : 0,
          sessions: 1,
          xp: award.xp,
          activeMs: Math.max(0, Math.round(elapsedMs)),
        },
        today,
      )

      return {
        result,
        xp: award.xp,
        reasons: award.reasons,
        missedExerciseIds: outcomes
          .filter((outcome) => !outcome.correct)
          .map((outcome) => outcome.exerciseId),
        completedNow: result.completed && !previous.completed,
        masteredNow: result.mastered && !previous.mastered,
      }
    },
  )

  // Badges are derived from everything stored, so they are worked out after the write.
  const newBadges = await awardBadges(profileId)
  return { ...summary, newBadges }
}
