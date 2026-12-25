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

function readStoredProfileId(): string | null {
  try {
    return window.sessionStorage.getItem(ACTIVE_PROFILE_KEY)
  } catch {
    return null
  }
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const profiles = useProfiles()
  const [storedId, setStoredId] = useState<string | null>(() => readStoredProfileId())

  // If the stored profile was deleted, `profile` resolves to null and the picker is shown.
  const profile = profiles?.find((candidate) => candidate.id === storedId) ?? null
  const profileId = profile?.id ?? null

  const appSettings = useAppSettings()
  const settings = useProfileSettings(profileId)

  useEffect(() => {
    if (profiles && storedId && !profiles.some((candidate) => candidate.id === storedId)) {
      try {
        window.sessionStorage.removeItem(ACTIVE_PROFILE_KEY)
      } catch {
        // sessionStorage can be unavailable in private modes; the picker still works.
      }
    }
  }, [profiles, storedId])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = appSettings.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', appSettings.theme === 'light' ? '#F3F5FB' : '#0A0F1E')
  }, [appSettings.theme])

  useEffect(() => {
    document.documentElement.dataset.textSize = profileId ? settings.textSize : 'normal'
  }, [profileId, settings.textSize])

  const selectProfile = useCallback((nextId: string) => {
    setStoredId(nextId)
    try {
      window.sessionStorage.setItem(ACTIVE_PROFILE_KEY, nextId)
    } catch {
      // Storing the choice is a convenience; the page still works without it.
    }
  }, [])

  const clearProfile = useCallback(() => {
    setStoredId(null)
    try {
      window.sessionStorage.removeItem(ACTIVE_PROFILE_KEY)
    } catch {
      // Ignore storage failures.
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

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext)
  if (!context) throw new Error('useProfile must be used inside ProfileProvider')
  return context
}

/** For pages that only make sense with a learner selected. */
export function useActiveProfile(): {
  profile: Profile
  profileId: string
  settings: ProfileSettings
} {
  const { profile, profileId, settings } = useProfile()
  if (!profile || !profileId) throw new Error('No active profile')
  return { profile, profileId, settings }
}
