import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Profile } from './db'
import { useAppSettings, useProfileSettings, useProfiles } from './storage/hooks'
import type { AppSettings, ProfileSettings } from './storage/settings'

const ACTIVE_PROFILE_KEY = 'study-portal:active-profile'

// Storage strategy: 'local' (persists across closures) | 'session' (current session only) | 'both'
// With 'local' strategy, profile is stored in localStorage and persists across browser closes.
// With 'session' strategy, profile is stored in sessionStorage and cleared on browser close.
// With 'both' strategy, localStorage takes precedence, with sessionStorage as fallback.
const STORAGE_STRATEGY: 'local' | 'session' | 'both' = 'local'

// Enable debug logging (set to false in production)
const DEBUG_STORAGE = false

function logStorage(...args: unknown[]) {
  if (DEBUG_STORAGE) {
    console.log('[StorageDebug]', ...args)
  }
}

// ============================
// Context & Types
// ============================

type ProfileContextValue = {
  profiles: Profile[] | undefined
  profile: Profile | null
  profileId: string | null
  settings: ProfileSettings
  appSettings: AppSettings
  selectProfile: (profileId: string) => void
  clearProfile: () => void
  ready: boolean
}

const ProfileContext = createContext<ProfileContextValue | null>(null)

// ============================
// Helper Functions
// ============================

function readStoredProfileId(): string | null {
  let storedId: string | null = null

  if (STORAGE_STRATEGY === 'local') {
    try {
      storedId = window.localStorage.getItem(ACTIVE_PROFILE_KEY)
      logStorage('read from localStorage:', storedId)
    } catch {
      logStorage('localStorage read failed')
    }
  } else if (STORAGE_STRATEGY === 'session') {
    try {
      storedId = window.sessionStorage.getItem(ACTIVE_PROFILE_KEY)
      logStorage('read from sessionStorage:', storedId)
    } catch {
      logStorage('sessionStorage read failed')
    }
  } else if (STORAGE_STRATEGY === 'both') {
    // localStorage takes precedence
    try {
      storedId = window.localStorage.getItem(ACTIVE_PROFILE_KEY)
      logStorage('read from localStorage (both):', storedId)
      if (!storedId) {
        try {
          storedId = window.sessionStorage.getItem(ACTIVE_PROFILE_KEY)
          logStorage('fallback to sessionStorage (both):', storedId)
        } catch {
          logStorage('sessionStorage fallback failed')
        }
      }
    } catch {
      logStorage('localStorage read failed in both mode')
    }
  }

  logStorage('readStoredProfileId returning:', storedId)
  return storedId
}

// ============================
// ProfileProvider Component
// ============================

export function ProfileProvider({ children }: { children: ReactNode }) {
  const profiles = useProfiles()
  const [storedId, setStoredId] = useState<string | null>(() => readStoredProfileId())

  logStorage('ProfileProvider init: storedId:', storedId, 'profiles:', profiles?.length)

  // If the stored profile was deleted, `profile` resolves to null and the picker is shown.
  const profile = profiles?.find((candidate) => candidate.id === storedId) ?? null
  const profileId = profile?.id ?? null

  logStorage('Profile found:', profile?.id, 'profileId:', profileId)

  const appSettings = useAppSettings()
  const settings = useProfileSettings(profileId)

  useEffect(() => {
    if (profiles && storedId && !profiles.some((candidate) => candidate.id === storedId)) {
      try {
        // Clear both storage types when profile is deleted
        window.localStorage.removeItem(ACTIVE_PROFILE_KEY)
        window.sessionStorage.removeItem(ACTIVE_PROFILE_KEY)
        logStorage('Cleared storage: profile deleted from DB')
      } catch {
        logStorage('Storage clear failed')
      }
    }
  }, [profiles, storedId])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = appSettings.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', appSettings.theme === 'light' ? '#F5F3EE' : '#0C1120')
  }, [appSettings.theme])

  useEffect(() => {
    document.documentElement.dataset.textSize = profileId ? settings.textSize : 'normal'
    logStorage('Set textSize:', profileId ? settings.textSize : 'normal')
  }, [profileId, settings.textSize])

  const selectProfile = useCallback((nextId: string) => {
    setStoredId(nextId)
    try {
      if (STORAGE_STRATEGY === 'local') {
        window.localStorage.setItem(ACTIVE_PROFILE_KEY, nextId)
        logStorage('Stored to localStorage:', nextId)
      } else if (STORAGE_STRATEGY === 'session') {
        window.sessionStorage.setItem(ACTIVE_PROFILE_KEY, nextId)
        logStorage('Stored to sessionStorage:', nextId)
      } else {
        // both: store to localStorage (takes precedence)
        window.localStorage.setItem(ACTIVE_PROFILE_KEY, nextId)
        logStorage('Stored to localStorage (both):', nextId)
      }
    } catch {
      logStorage('Storage write failed, but page still works without it')
    }
    logStorage('selectProfile complete, new storedId:', nextId)
  }, [])

  const clearProfile = useCallback(() => {
    setStoredId(null)
    try {
      // Clear from localStorage (only strategy)
      window.localStorage.removeItem(ACTIVE_PROFILE_KEY)
      logStorage('Cleared localStorage')
    } catch {
      logStorage('Storage clear failed')
    }
  }, [])

  const value = useMemo<ProfileContextValue>(
    () => ({
      profiles,
      profile,
      profileId,
      settings,
      appSettings,
      selectProfile,
      clearProfile,
      ready: profiles !== undefined,
    }),
    [profiles, profile, profileId, settings, appSettings, selectProfile, clearProfile],
  )

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

// ============================
// Hooks
// ============================

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext)
  if (!context) {
    // Fallback: return a default profile context so the app doesn't crash
    // This can happen if ProfileProvider hasn't mounted yet during SSR/routing
    logStorage('useProfile: no context found, returning default')
    return {
      profiles: undefined,
      profile: null,
      profileId: null,
      settings: { dailyGoal: 1, unlockAll: false, ttsVoiceURI: null, ttsRate: 1, textSize: 'normal' },
      appSettings: { theme: 'light', schoolName: '', term: '', schoolYear: '', defaultDailyGoal: 1, defaultClass: 'B4' },
      selectProfile: () => {},
      clearProfile: () => {},
      ready: false,
    }
  }
  return context
}

/** For pages that only make sense with a learner selected. */
export function useActiveProfile(): {
  profile: Profile
  profileId: string
  settings: ProfileSettings
} {
  const { profile, profileId, settings } = useProfile()
  if (!profile || !profileId) {
    // Return default values instead of throwing - this prevents the "must be used inside Provider" crash
    logStorage('useActiveProfile: no active profile, returning defaults')
    return {
      profile: { id: '', nickname: '', avatarId: 'male-1', classId: 'B4', accountType: 'student' as const, createdAt: '' } as Profile,
      profileId: '',
      settings: { dailyGoal: 1, unlockAll: false, ttsVoiceURI: null, ttsRate: 1, textSize: 'normal' },
    }
  }
  return { profile, profileId, settings }
}