import { describe, expect, it } from 'vitest'
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_PROFILE_SETTINGS,
  mergeAppSettings,
  mergeProfileSettings,
} from './settings'

describe('mergeAppSettings', () => {
  it('defaults to light theme when empty', () => {
    expect(mergeAppSettings(null).theme).toBe('light')
    expect(mergeAppSettings(undefined).theme).toBe('light')
  })

  it('keeps dark theme when set', () => {
    expect(mergeAppSettings({ theme: 'dark' }).theme).toBe('dark')
  })

  it('rejects unknown theme values', () => {
    expect(mergeAppSettings({ theme: 'sepia' }).theme).toBe('light')
  })

  it('preserves school fields', () => {
    const merged = mergeAppSettings({
      theme: 'dark',
      schoolName: 'Acme School',
      term: 'Term 2',
      schoolYear: '2026/2027',
      defaultDailyGoal: 2,
      defaultClass: 'B7',
    })
    expect(merged.schoolName).toBe('Acme School')
    expect(merged.term).toBe('Term 2')
    expect(merged.schoolYear).toBe('2026/2027')
    expect(merged.defaultDailyGoal).toBe(2)
    expect(merged.defaultClass).toBe('B7')
  })

  it('falls back to defaults for missing school fields', () => {
    const merged = mergeAppSettings({ theme: 'light' })
    expect(merged.schoolName).toBe('')
    expect(merged.term).toBe('')
    expect(merged.schoolYear).toBe('')
    expect(merged.defaultDailyGoal).toBe(DEFAULT_APP_SETTINGS.defaultDailyGoal)
    expect(merged.defaultClass).toBe(DEFAULT_APP_SETTINGS.defaultClass)
  })

  it('clamps invalid daily goal', () => {
    expect(mergeAppSettings({ defaultDailyGoal: 99 }).defaultDailyGoal).toBe(3)
    expect(mergeAppSettings({ defaultDailyGoal: 0 }).defaultDailyGoal).toBe(1)
  })
})

describe('mergeProfileSettings', () => {
  it('defaults correctly', () => {
    const merged = mergeProfileSettings(null)
    expect(merged.dailyGoal).toBe(DEFAULT_PROFILE_SETTINGS.dailyGoal)
    expect(merged.textSize).toBe('normal')
    expect(merged.ttsRate).toBe(1)
    expect(merged.unlockAll).toBe(false)
    expect(merged.ttsVoiceURI).toBeNull()
  })

  it('preserves valid values', () => {
    const merged = mergeProfileSettings({
      dailyGoal: 3,
      unlockAll: true,
      ttsVoiceURI: 'voice-1',
      ttsRate: 1.2,
      textSize: 'large',
    })
    expect(merged.dailyGoal).toBe(3)
    expect(merged.unlockAll).toBe(true)
    expect(merged.ttsVoiceURI).toBe('voice-1')
    expect(merged.ttsRate).toBe(1.2)
    expect(merged.textSize).toBe('large')
  })

  it('clamps tts rate', () => {
    expect(mergeProfileSettings({ ttsRate: 5 }).ttsRate).toBe(1.3)
    expect(mergeProfileSettings({ ttsRate: 0.1 }).ttsRate).toBe(0.6)
  })
})
