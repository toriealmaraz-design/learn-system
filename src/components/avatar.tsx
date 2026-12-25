import './avatar.css'

export const AVATARS: { id: string; label: string }[] = [
  { id: 'sun', label: 'Sun' },
  { id: 'sea', label: 'Sea' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'plum', label: 'Plum' },
  { id: 'clay', label: 'Clay' },
  { id: 'berry', label: 'Berry' },
]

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
  return (
    <span className={`avatar avatar--${size} avatar--${known}`} aria-hidden="true">
      {initial}
    </span>
  )
}
