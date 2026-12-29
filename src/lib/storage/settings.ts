import { db } from '../db'
import { clampDailyGoal, type DailyGoal } from '../learning/mastery'

export type ThemeName = 'dark' | 'light'
export type TextSize = 'normal' | 'large'

export interface AppSettings {
  theme: ThemeName
  schoolName: string
  term: string
  schoolYear: string
  defaultDailyGoal: DailyGoal
  defaultClass: string
}

export interface ProfileSettings {
  dailyGoal: DailyGoal
  unlockAll: boolean
  ttsVoiceURI: string | null
  ttsRate: number
  textSize: TextSize
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'light',
  schoolName: '',
  term: '',
  schoolYear: '',
  defaultDailyGoal: 1,
  defaultClass: 'B4',
}

export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = {
  dailyGoal: 1,
  unlockAll: false,
  ttsVoiceURI: null,
  ttsRate: 1,
  textSize: 'normal',
}

export const APP_SETTINGS_KEY = 'app'

export function profileSettingsKey(profileId: string): string {
  return `profile:${profileId}`
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

export function mergeAppSettings(value: unknown): AppSettings {
  const record = asRecord(value)
  const dailyGoal = clampDailyGoal(typeof record.defaultDailyGoal === 'number' ? record.defaultDailyGoal : 1)
  return {
    theme: record.theme === 'dark' ? 'dark' : 'light',
    schoolName: typeof record.schoolName === 'string' ? record.schoolName : '',
    term: typeof record.term === 'string' ? record.term : '',
    schoolYear: typeof record.schoolYear === 'string' ? record.schoolYear : '',
    defaultDailyGoal: dailyGoal,
    defaultClass: typeof record.defaultClass === 'string' ? record.defaultClass : 'B4',
  }
}

export function mergeProfileSettings(value: unknown): ProfileSettings {
  const record = asRecord(value)
  const rate = typeof record.ttsRate === 'number' && Number.isFinite(record.ttsRate)
    ? Math.min(1.3, Math.max(0.6, record.ttsRate))
    : DEFAULT_PROFILE_SETTINGS.ttsRate
  return {
    dailyGoal: clampDailyGoal(typeof record.dailyGoal === 'number' ? record.dailyGoal : 1),
    unlockAll: record.unlockAll === true,
    ttsVoiceURI: typeof record.ttsVoiceURI === 'string' ? record.ttsVoiceURI : null,
    ttsRate: rate,
    textSize: record.textSize === 'large' ? 'large' : 'normal',
  }
}

export async function getAppSettings(): Promise<AppSettings> {
  const record = await db.settings.get(APP_SETTINGS_KEY)
  return mergeAppSettings(record?.value)
}

export async function saveAppSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const next = { ...(await getAppSettings()), ...patch }
  await db.settings.put({ key: APP_SETTINGS_KEY, value: next })
  return next
}

export async function getProfileSettings(profileId: string): Promise<ProfileSettings> {
  const record = await db.settings.get(profileSettingsKey(profileId))
  return mergeProfileSettings(record?.value)
}

export async function saveProfileSettings(
  profileId: string,
  patch: Partial<ProfileSettings>,
): Promise<ProfileSettings> {
  const next = { ...(await getProfileSettings(profileId)), ...patch }
  await db.settings.put({ key: profileSettingsKey(profileId), value: next })
  return next
}
