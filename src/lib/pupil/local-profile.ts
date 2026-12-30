/** Keeps a signed-in pupil connected to a local learner profile across browser closes. */
import { CLASS_IDS, type ClassId } from '../../content/classes'
import { createProfile, getProfile, listProfiles, updateProfile } from '../storage/profiles'

export const ACTIVE_PROFILE_KEY = 'study-portal:active-profile'
const PUPIL_PROFILE_PREFIX = 'study-portal:pupil-profile:'

export interface SignedInPupil {
  id: string
  username: string
  fullName?: string
  level?: string | null
}

function classIdFor(level?: string | null): ClassId {
  return CLASS_IDS.find((id) => id === level) ?? 'B4'
}

function nicknameFor(pupil: SignedInPupil): string {
  const first = (pupil.fullName ?? '').trim().split(/\s+/)[0] ?? ''
  return (first || pupil.username || 'Learner').slice(0, 20)
}

function avatarFor(pupilId: string): string {
  const threeD = ['male-1', 'male-2', 'female-1', 'female-2']
  let hash = 0
  for (let i = 0; i < pupilId.length; i += 1) hash = (hash * 31 + pupilId.charCodeAt(i)) | 0
  return threeD[Math.abs(hash) % threeD.length]
}

function setActive(profileId: string) {
  try {
    window.localStorage.setItem(ACTIVE_PROFILE_KEY, profileId)
  } catch {
    // Storage may be unavailable; the in-memory React state still works.
  }
}

/**
 * Returns the local profile id for a signed-in pupil, creating one on first sign-in.
 * No class code is involved; a returning pupil always lands straight on the dashboard.
 */
export async function ensureLocalProfileForPupil(pupil: SignedInPupil): Promise<string> {
  const key = `${PUPIL_PROFILE_PREFIX}${pupil.id}`
  let mappedId: string | null
  try {
    mappedId = window.localStorage.getItem(key)
  } catch {
    mappedId = null
  }

  const mapped = mappedId ? await getProfile(mappedId) : undefined
  if (mappedId && mapped) {
    // Repair profiles that an earlier version filed under the wrong class.
    if (mapped.classId !== classIdFor(pupil.level)) {
      await updateProfile(mappedId, { classId: classIdFor(pupil.level) })
    }
    setActive(mappedId)
    return mappedId
  }

  // Migration for learners who created a local profile before pupil accounts existed.
  // Adopt an unclaimed matching student profile only when there is exactly one candidate,
  // so siblings sharing a device never get each other's progress.
  const profiles = await listProfiles()
  const adoptedPrefix = 'study-portal:pupil-adopted:'
  const candidates = profiles.filter((candidate) => {
    try {
      return (
        candidate.accountType === 'student' &&
        candidate.classId === classIdFor(pupil.level) &&
        !window.localStorage.getItem(`${adoptedPrefix}${candidate.id}`)
      )
    } catch {
      return false
    }
  })
  if (candidates.length === 1) {
    const existing = candidates[0]
    try {
      window.localStorage.setItem(key, existing.id)
      window.localStorage.setItem(`${adoptedPrefix}${existing.id}`, pupil.id)
    } catch {
      // ignore
    }
    setActive(existing.id)
    return existing.id
  }

  const profile = await createProfile({
    nickname: nicknameFor(pupil),
    classId: classIdFor(pupil.level),
    avatarId: avatarFor(pupil.id),
    accountType: 'student',
  })
  try {
    window.localStorage.setItem(key, profile.id)
  } catch {
    // ignore
  }
  setActive(profile.id)
  return profile.id
}
