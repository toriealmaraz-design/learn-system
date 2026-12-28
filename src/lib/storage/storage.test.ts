import { describe, expect, it } from 'vitest'
import type { Lesson } from '../../content/schema'
import { addDays, todayKey } from '../dates'
import { db, progressId } from '../db'
import type { Exercise } from '../../content/schema'
import { completeLessonAttempt, recordExerciseAttempt } from './sessions'
import { recordReviewAnswer } from './review'
import { createProfile, deleteProfile, resetProfileProgress } from './profiles'
import { saveCustomLesson } from './lessons'
import { deleteMaterial, listMaterials, saveMaterial } from './materials'
import { exportBackup, importBackup, parseBackupText, validateBackup } from './backup'
import { listActivity } from './activity'
import { getProfileSettings, saveProfileSettings } from './settings'

const exercises: Exercise[] = [
  {
    id: 'q1',
    sectionId: 's1',
    type: 'multiple_choice',
    prompt: 'One',
    options: ['A', 'B'],
    answer: 'A',
    explanation: 'A.',
  },
  {
    id: 'q2',
    sectionId: 's1',
    type: 'true_false',
    prompt: 'Two',
    answer: true,
    explanation: 'True.',
  },
  {
    id: 'q3',
    sectionId: 's2',
    type: 'fill_in_blank',
    prompt: 'Three',
    answers: ['yes'],
    explanation: 'Yes.',
  },
  {
    id: 'q4',
    sectionId: 's2',
    type: 'put_in_order',
    prompt: 'Four',
    items: [
      { id: 'a', text: 'First' },
      { id: 'b', text: 'Second' },
      { id: 'c', text: 'Third' },
    ],
    explanation: 'Ordered.',
  },
]

const lesson: Lesson = {
  id: 'test-lesson',
  classId: 'B4',
  area: 'school',
  subjectId: 'science',
  unit: { id: 'unit-one', title: 'Unit one' },
  order: 1,
  title: 'Test lesson',
  objective: 'Objective.',
  curriculumRef: '',
  status: 'checked',
  estimatedMinutes: 8,
  sections: [
    { id: 's1', heading: 'One', text: 'Text one.' },
    { id: 's2', heading: 'Two', text: 'Text two.' },
  ],
  exercises,
}

async function answer(
  profileId: string,
  step: number,
  correct: boolean,
  tries: number,
  sectionIndex = 0,
) {
  const exercise = exercises[step]
  await recordExerciseAttempt({
    profileId,
    lessonId: lesson.id,
    sectionId: exercise.sectionId,
    exerciseId: exercise.id,
    exerciseType: exercise.type,
    correct,
    tries,
    timeMs: 1500,
    sectionIndex,
    exerciseIndex: step,
  })
}

async function answerAll(profileId: string, pattern: { correct: boolean; tries: number }[]) {
  for (let index = 0; index < pattern.length; index += 1) {
    await answer(profileId, index, pattern[index].correct, pattern[index].tries, index < 2 ? 0 : 1)
  }
}

const allFirstTry = [
  { correct: true, tries: 1 },
  { correct: true, tries: 1 },
  { correct: true, tries: 1 },
  { correct: true, tries: 1 },
]

describe('lesson sessions', () => {
  it('records attempts, completes the lesson, masters it at 100% and awards XP plus badges', async () => {
    const profile = await createProfile({ nickname: 'Ama', classId: 'B4', avatarId: 'sun', accountType: 'student' })
    await answerAll(profile.id, allFirstTry)

    const progress = await db.progress.get(progressId(profile.id, lesson.id))
    expect(progress?.completed).toBe(false)
    expect(Object.keys(progress?.sessionOutcomes ?? {})).toHaveLength(4)

    const attempts = await db.attempts.where('profileId').equals(profile.id).toArray()
    expect(attempts).toHaveLength(4)
    expect(attempts.every((item) => item.firstTry && item.tries === 1)).toBe(true)

    const summary = await completeLessonAttempt(profile.id, lesson, 60_000)
    expect(summary.result).toMatchObject({ completed: true, mastered: true, firstTryScore: 100 })
    expect(summary.xp).toBe(30)
    expect(summary.completedNow).toBe(true)
    expect(summary.masteredNow).toBe(true)
    expect(summary.newBadges).toEqual(expect.arrayContaining(['first-lesson', 'first-mastered']))

    const saved = await db.progress.get(progressId(profile.id, lesson.id))
    expect(saved?.mastered).toBe(true)
    expect(saved?.completedOn).toBe(todayKey())
    expect(saved?.sessionOutcomes).toEqual({})

    const [day] = await listActivity(profile.id)
    expect(day).toMatchObject({ lessonsCompleted: 1, sessions: 1, xp: 30, activeMs: 60_000 })
  })

  it('creates review cards only for questions missed on the first try', async () => {
    const profile = await createProfile({ nickname: 'Kofi', classId: 'B4', avatarId: 'sea', accountType: 'student' })
    await answerAll(profile.id, [
      { correct: false, tries: 1 },
      { correct: true, tries: 1 },
      { correct: true, tries: 1 },
      { correct: true, tries: 1 },
    ])
    const summary = await completeLessonAttempt(profile.id, lesson)
    expect(summary.result.firstTryScore).toBe(75)
    expect(summary.result.mastered).toBe(false)
    expect(summary.missedExerciseIds).toEqual(['q1'])

    const cards = await db.review.where('profileId').equals(profile.id).toArray()
    expect(cards).toHaveLength(1)
    expect(cards[0]).toMatchObject({ exerciseId: 'q1', box: 1, dueAt: addDays(todayKey(), 1) })
  })

  it('does not award XP again for repeating a mastered lesson on the same day', async () => {
    const profile = await createProfile({ nickname: 'Esi', classId: 'B4', avatarId: 'leaf', accountType: 'student' })
    await answerAll(profile.id, allFirstTry)
    const first = await completeLessonAttempt(profile.id, lesson)
    expect(first.xp).toBe(30)

    await answerAll(profile.id, allFirstTry)
    const second = await completeLessonAttempt(profile.id, lesson)
    expect(second.xp).toBe(0)
    expect(second.completedNow).toBe(false)
    expect(second.masteredNow).toBe(false)

    const [day] = await listActivity(profile.id)
    expect(day.xp).toBe(30)
    expect(day.lessonsCompleted).toBe(1)
  })

  it('rewards reaching mastery and improvement on a retry, then stops rewarding', async () => {
    const profile = await createProfile({ nickname: 'Yaw', classId: 'B4', avatarId: 'clay', accountType: 'student' })
    await answerAll(profile.id, [
      { correct: false, tries: 1 },
      { correct: false, tries: 2 },
      { correct: true, tries: 1 },
      { correct: true, tries: 1 },
    ])
    const first = await completeLessonAttempt(profile.id, lesson)
    expect(first.result.firstTryScore).toBe(50)
    expect(first.xp).toBe(20)

    // Second attempt: every question right first try (60 points better).
    await answerAll(profile.id, allFirstTry)
    const second = await completeLessonAttempt(profile.id, lesson)
    expect(second.result.firstTryScore).toBe(100)
    expect(second.xp).toBe(15)
    expect(second.masteredNow).toBe(true)

    // The missed-first-time question had a card; getting it right first try moves it up a box.
    const card = await db.review.get(`${profile.id}:${lesson.id}:q1`)
    expect(card?.box).toBe(2)
    expect(card?.dueAt).toBe(addDays(todayKey(), 3))

    await answerAll(profile.id, allFirstTry)
    const third = await completeLessonAttempt(profile.id, lesson)
    expect(third.xp).toBe(0)
  })
})

describe('review answers', () => {
  it('moves a correct card up and a wrong card back to box 1, with 2 XP per correct answer', async () => {
    const profile = await createProfile({ nickname: 'Adwoa', classId: 'B7', avatarId: 'plum', accountType: 'student' })
    const today = todayKey()
    const card = {
      id: `${profile.id}:l:x`,
      profileId: profile.id,
      lessonId: 'l',
      sectionId: 's1',
      exerciseId: 'x',
      box: 1,
      dueAt: today,
      addedAt: new Date().toISOString(),
      lastReviewedAt: null,
    }
    await db.review.put(card)

    const right = await recordReviewAnswer(profile.id, card, true)
    expect(right.card.box).toBe(2)
    expect(right.card.dueAt).toBe(addDays(today, 3))
    expect(right.xp).toBe(2)
    expect(right.card.lastReviewedAt).not.toBeNull()

    const wrong = await recordReviewAnswer(profile.id, right.card, false)
    expect(wrong.card.box).toBe(1)
    expect(wrong.card.dueAt).toBe(addDays(today, 1))
    expect(wrong.xp).toBe(0)

    const [day] = await listActivity(profile.id)
    expect(day).toMatchObject({ reviewAnswered: 2, reviewCorrect: 1, xp: 2 })
  })
})

describe('profiles and settings', () => {
  it('removes everything that belongs to a deleted profile', async () => {
    const profile = await createProfile({ nickname: 'Kwesi', classId: 'B4', avatarId: 'berry', accountType: 'student' })
    await answerAll(profile.id, allFirstTry)
    await completeLessonAttempt(profile.id, lesson)
    await saveProfileSettings(profile.id, { dailyGoal: 2 })

    await deleteProfile(profile.id)

    expect(await db.profiles.count()).toBe(0)
    expect(await db.progress.where('profileId').equals(profile.id).count()).toBe(0)
    expect(await db.attempts.where('profileId').equals(profile.id).count()).toBe(0)
    expect(await db.activity.where('profileId').equals(profile.id).count()).toBe(0)
    expect(await db.badges.where('profileId').equals(profile.id).count()).toBe(0)
    expect((await getProfileSettings(profile.id)).dailyGoal).toBe(1)
  })

  it('resets progress but keeps the profile and its settings', async () => {
    const profile = await createProfile({ nickname: 'Afia', classId: 'B4', avatarId: 'sky', accountType: 'student' })
    await saveProfileSettings(profile.id, { dailyGoal: 3, unlockAll: true })
    await answerAll(profile.id, allFirstTry)
    await completeLessonAttempt(profile.id, lesson)

    await resetProfileProgress(profile.id)

    expect(await db.profiles.count()).toBe(1)
    expect(await db.progress.count()).toBe(0)
    expect(await db.attempts.count()).toBe(0)
    expect(await db.activity.count()).toBe(0)
    expect(await db.review.count()).toBe(0)
    expect(await getProfileSettings(profile.id)).toMatchObject({ dailyGoal: 3, unlockAll: true })
  })

  it('keeps profile settings between reads and rejects empty nicknames', async () => {
    const profile = await createProfile({ nickname: '  Nana ', classId: 'B7', avatarId: 'sun', accountType: 'student' })
    expect(profile.nickname).toBe('Nana')
    await saveProfileSettings(profile.id, { ttsRate: 0.8, ttsVoiceURI: 'voice-1', textSize: 'large' })
    const settings = await getProfileSettings(profile.id)
    expect(settings).toMatchObject({ ttsRate: 0.8, ttsVoiceURI: 'voice-1', textSize: 'large', dailyGoal: 1 })

    await expect(createProfile({ nickname: '   ', classId: 'B4', avatarId: 'sun', accountType: 'student' })).rejects.toThrow()
  })
})

describe('backup', () => {
  it('exports and restores everything in one file', async () => {
    const profile = await createProfile({ nickname: 'Akua', classId: 'B4', avatarId: 'sun', accountType: 'student' })
    await saveProfileSettings(profile.id, { dailyGoal: 2 })
    await answerAll(profile.id, allFirstTry)
    await completeLessonAttempt(profile.id, lesson)
    await saveCustomLesson(lesson)
    await saveMaterial({
      title: 'Plants notes',
      fileName: 'plants.txt',
      format: 'text',
      text: 'Plants need water, air and sunlight.',
    })

    const backup = await exportBackup()
    expect(validateBackup(backup).ok).toBe(true)

    // Wipe everything the way a new browser would be empty.
    await Promise.all(db.tables.map((table) => table.clear()))
    expect(await db.profiles.count()).toBe(0)

    await importBackup(backup)
    expect(await db.profiles.count()).toBe(1)
    expect(await db.progress.count()).toBe(1)
    expect(await db.customLessons.count()).toBe(1)
    expect(await db.attempts.count()).toBe(4)
    expect(await db.materials.count()).toBe(1)
    expect((await getProfileSettings(profile.id)).dailyGoal).toBe(2)
  })

  it('restores an older backup that has no materials section', async () => {
    const backup = await exportBackup()
    delete (backup.data as { materials?: unknown }).materials
    const parsed = validateBackup(JSON.parse(JSON.stringify(backup)))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.backup.data.materials).toEqual([])
    await importBackup(parsed.backup)
    expect(await db.materials.count()).toBe(0)
  })

  it('keeps uploaded material on the device until it is removed', async () => {
    const saved = await saveMaterial({
      title: '  Water cycle notes  ',
      fileName: 'water-cycle.pdf',
      format: 'pdf',
      text: 'Water evaporates from the sea and rises into the air.',
    })
    expect(saved.title).toBe('Water cycle notes')
    expect(saved.wordCount).toBe(10)
    expect(saved.id.startsWith('mat-')).toBe(true)

    const again = await saveMaterial({
      title: 'Second material',
      format: 'pasted',
      text: 'Clouds form when water vapour cools down.',
    })
    const listed = await listMaterials()
    expect(listed.map((material) => material.id)).toContain(saved.id)
    expect(listed.map((material) => material.id)).toContain(again.id)

    await deleteMaterial(saved.id)
    const after = await listMaterials()
    expect(after.map((material) => material.id)).not.toContain(saved.id)
    expect(after.map((material) => material.id)).toContain(again.id)
  })

  it('rejects files that are not backups, with clear errors', () => {
    expect(parseBackupText('not json').ok).toBe(false)
    const wrong = validateBackup({ app: 'something-else', version: 1 })
    expect(wrong.ok).toBe(false)
    if (!wrong.ok) expect(wrong.errors.length).toBeGreaterThan(0)

    const badLesson = validateBackup({
      app: 'study-portal',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        profiles: [],
        progress: [],
        attempts: [],
        review: [],
        activity: [],
        badges: [],
        typing: [],
        coding: [],
        datalab: [],
        surveys: [],
        settings: [],
        customLessons: [{ id: 'bad', lesson: { id: 'nope' } }],
        statusOverrides: [],
      },
    })
    expect(badLesson.ok).toBe(false)
    if (!badLesson.ok) expect(badLesson.errors[0]).toContain('customLessons.0')
  })
})
