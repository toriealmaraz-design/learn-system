import './avatar.css'

export const AVATARS: { id: string; label: string }[] = [
  { id: 'sun', label: 'Sun' },
  { id: 'sea', label: 'Sea' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'plum', label: 'Plum' },
  { id: 'clay', label: 'Clay' },
  { id: 'berry', label: 'Berry' },
]

export const AVATAR_IMAGES: Record<string, string> = {
  'male-1': '/avatars/male-1.jpg',
  'male-2': '/avatars/male-2.jpg',
  'female-1': '/avatars/female-1.jpg',
  'female-2': '/avatars/female-2.jpg',
}

export function isImageAvatar(avatarId: string): boolean {
  return avatarId in AVATAR_IMAGES
}

export function avatarLabel(avatarId: string): string {
  return AVATARS.find((avatar) => avatar.id === avatarId)?.label ?? 'Sun'
}

export function Avatar({
  nickname,
  avatarId,
  size = 'md',
}: {
  nickname: string
  avatarId: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const known = AVATARS.some((avatar) => avatar.id === avatarId) ? avatarId : 'sun'
  const initial = nickname.trim().charAt(0).toUpperCase() || '?'
  if (isImageAvatar(avatarId)) {
    return (
      <span className={`avatar avatar--${size} avatar--image`} aria-hidden="true">
        <img src={AVATAR_IMAGES[avatarId]} alt="" />
      </span>
    )
  }
  return (
    <span className={`avatar avatar--${size} avatar--${known}`} aria-hidden="true">
      {initial}
    </span>
  )
}
