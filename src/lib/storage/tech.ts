import { db, type SurveyRecord } from '../db'
import { newId } from '../shuffle'
import { addActivity, awardBadges } from './activity'

export const TYPING_PASS_ACCURACY = 90

export interface TypingResultInput {
  accuracy: number
  wpm: number
}

export function typingStagePassed(result: TypingResultInput): boolean {
  return result.accuracy >= TYPING_PASS_ACCURACY
}

/** Accuracy first: a stage only unlocks the next one at 90% accuracy or better. */
export async function saveTypingStage(
  profileId: string,
  stageId: string,
  result: TypingResultInput,
): Promise<{ passed: boolean; newBadges: string[] }> {
  const id = `${profileId}:${stageId}`
  const passedNow = typingStagePassed(result)
  const passed = await db.transaction('rw', [db.typing, db.activity], async () => {
    const existing = await db.typing.get(id)
    const firstPass = passedNow && !existing?.passed
    const isPassed = Boolean(existing?.passed || passedNow)
    await db.typing.put({
      id,
      profileId,
      stageId,
      bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, result.accuracy),
      bestWpm: Math.max(existing?.bestWpm ?? 0, result.wpm),
      attempts: (existing?.attempts ?? 0) + 1,
      passed: isPassed,
      updatedAt: new Date().toISOString(),
    })
    await addActivity(profileId, { sessions: 1, xp: firstPass ? 10 : 0 })
    return isPassed
  })
  // Badges are derived from all stored progress, so they are checked after the write commits.
  const newBadges = await awardBadges(profileId)
  return { passed, newBadges }
}

export async function saveCodingRun(
  profileId: string,
  challengeId: string,
  input: { passed: boolean; code: string },
): Promise<{ newBadges: string[] }> {
  const id = `${profileId}:${challengeId}`
  await db.transaction('rw', [db.coding, db.activity], async () => {
    const existing = await db.coding.get(id)
    const firstPass = input.passed && !existing?.passed
    await db.coding.put({
      id,
      profileId,
      challengeId,
      passed: Boolean(existing?.passed || input.passed),
      code: input.code,
      updatedAt: new Date().toISOString(),
    })
    if (firstPass || input.passed) {
      await addActivity(profileId, { sessions: 1, xp: firstPass ? 10 : 0 })
    }
  })
  // Badges are derived from all stored progress, so they are checked after the write commits.
  const newBadges = await awardBadges(profileId)
  return { newBadges }
}

/** Keeps the learner's code for a challenge without recording a session. */
export async function saveCodingDraft(profileId: string, challengeId: string, code: string): Promise<void> {
  const id = `${profileId}:${challengeId}`
  // Read and write in one transaction so a draft save cannot undo a pass that lands at the same time.
  await db.transaction('rw', db.coding, async () => {
    const existing = await db.coding.get(id)
    await db.coding.put({
      id,
      profileId,
      challengeId,
      passed: existing?.passed ?? false,
      code,
      updatedAt: new Date().toISOString(),
    })
  })
}

export async function markDataLabDone(profileId: string, activityId: string): Promise<{ newBadges: string[] }> {
  const id = `${profileId}:${activityId}`
  await db.transaction('rw', [db.datalab, db.activity], async () => {
    const existing = await db.datalab.get(id)
    const firstTime = !existing?.done
    await db.datalab.put({
      id,
      profileId,
      activityId,
      done: true,
      updatedAt: new Date().toISOString(),
    })
    if (firstTime) await addActivity(profileId, { sessions: 1, xp: 5 })
  })
  // Badges are derived from all stored progress, so they are checked after the write commits.
  const newBadges = await awardBadges(profileId)
  return { newBadges }
}

export async function saveSurvey(
  profileId: string,
  question: string,
  options: { label: string; count: number }[],
): Promise<SurveyRecord> {
  const record: SurveyRecord = {
    id: newId(),
    profileId,
    question: question.trim().slice(0, 80),
    options: options
      .map((option) => ({ label: option.label.trim().slice(0, 30), count: Math.max(0, Math.round(option.count)) }))
      .filter((option) => option.label.length > 0),
    updatedAt: new Date().toISOString(),
  }
  await db.surveys.add(record)
  return record
}

export async function deleteSurvey(id: string): Promise<void> {
  await db.surveys.delete(id)
}
