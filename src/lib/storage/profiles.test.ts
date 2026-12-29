import { describe, expect, it } from 'vitest'
import { db } from '../db'
import { createProfile, updateProfile } from './profiles'

describe('profiles', () => {
  it('creates a profile with trimmed nickname', async () => {
    const profile = await createProfile({
      nickname: '  Ada  ',
      classId: 'B4',
      avatarId: 'sun',
      accountType: 'student',
    })
    expect(profile.nickname).toBe('Ada')
    expect(profile.avatarId).toBe('sun')
    const stored = await db.profiles.get(profile.id)
    expect(stored?.nickname).toBe('Ada')
  })

  it('rejects an empty nickname', async () => {
    await expect(
      createProfile({ nickname: '   ', classId: 'B4', avatarId: 'sun', accountType: 'student' }),
    ).rejects.toThrow()
  })

  it('updates nickname and avatar', async () => {
    const profile = await createProfile({
      nickname: 'Ada',
      classId: 'B4',
      avatarId: 'sun',
      accountType: 'student',
    })
    await updateProfile(profile.id, { nickname: 'Grace', avatarId: 'sea' })
    const stored = await db.profiles.get(profile.id)
    expect(stored?.nickname).toBe('Grace')
    expect(stored?.avatarId).toBe('sea')
  })

  it('rejects an empty nickname on update', async () => {
    const profile = await createProfile({
      nickname: 'Ada',
      classId: 'B4',
      avatarId: 'sun',
      accountType: 'student',
    })
    await expect(updateProfile(profile.id, { nickname: '   ' })).rejects.toThrow()
  })

  it('trims nickname length on update', async () => {
    const profile = await createProfile({
      nickname: 'Ada',
      classId: 'B4',
      avatarId: 'sun',
      accountType: 'student',
    })
    await updateProfile(profile.id, { nickname: 'A'.repeat(50) })
    const stored = await db.profiles.get(profile.id)
    expect(stored?.nickname.length).toBeLessThanOrEqual(20)
  })
})
