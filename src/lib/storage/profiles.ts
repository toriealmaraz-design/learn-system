import type { ClassId } from '../../content/classes'
import { db, type Profile, type AccountType } from '../db'
import { newId } from '../shuffle'

export const AVATAR_IDS = ['sun', 'sea', 'leaf', 'sky', 'plum', 'clay'] as const
export type AvatarId = (typeof AVATAR_IDS)[number]

export const MAX_NICKNAME_LENGTH = 20

export async function listProfiles(): Promise<Profile[]> {
  return db.profiles.orderBy('createdAt').toArray()
}

export async function createProfile(input: {
  nickname: string
  classId: ClassId
  avatarId: string
  accountType: AccountType
}): Promise<Profile> {
  const nickname = input.nickname.trim().slice(0, MAX_NICKNAME_LENGTH)
  if (!nickname) throw new Error('A profile needs a nickname')
  const profile: Profile = {
    id: newId(),
    nickname,
    classId: input.classId,
    avatarId: input.avatarId,
    accountType: input.accountType,
    createdAt: new Date().toISOString(),
  }
  await db.profiles.add(profile)
  return profile
}

export async function updateProfile(
  id: string,
  patch: Partial<Pick<Profile, 'nickname' | 'avatarId' | 'classId'>>,
): Promise<void> {
  const clean: Partial<Profile> = {}
  if (patch.nickname !== undefined) clean.nickname = patch.nickname.trim().slice(0, MAX_NICKNAME_LENGTH)
  if (patch.avatarId !== undefined) clean.avatarId = patch.avatarId
  if (patch.classId !== undefined) clean.classId = patch.classId
  if (clean.nickname === '') throw new Error('A profile needs a nickname')
  await db.profiles.update(id, clean)
}

/** Removes a profile and everything that belongs to it. */
export async function deleteProfile(profileId: string): Promise<void> {
  const owned = [
    db.progress,
    db.attempts,
    db.review,
    db.activity,
    db.badges,
    db.typing,
    db.coding,
    db.datalab,
    db.surveys,
  ] as const

  await db.transaction(
    'rw',
    [db.profiles, db.settings, ...owned],
    async () => {
      await db.profiles.delete(profileId)
      await db.settings.delete(`profile:${profileId}`)
      for (const table of owned) {
        const keys = await table.where('profileId').equals(profileId).primaryKeys()
        await table.bulkDelete(keys)
      }
    },
  )
}

/** Clears all learning progress for one profile but keeps the profile and its settings. */
export async function resetProfileProgress(profileId: string): Promise<void> {
  const owned = [
    db.progress,
    db.attempts,
    db.review,
    db.activity,
    db.badges,
    db.typing,
    db.coding,
    db.datalab,
    db.surveys,
  ] as const

  await db.transaction('rw', owned, async () => {
    for (const table of owned) {
      const keys = await table.where('profileId').equals(profileId).primaryKeys()
      await table.bulkDelete(keys)
    }
  })
}

export async function getProfile(profileId: string): Promise<Profile | undefined> {
  return db.profiles.get(profileId)
}
