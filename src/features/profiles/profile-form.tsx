import { useId, useState, type FormEvent } from 'react'
import { Button } from '../../components/button'
import { Avatar, AVATARS } from '../../components/avatar'
import { ACTIVE_CLASS_IDS, CLASS_LABELS, type ClassId } from '../../content/classes'
import { AccountType } from '../../lib/db'
import { MAX_NICKNAME_LENGTH } from '../../lib/storage/profiles'
import './profile-form.css'

export interface ProfileFormValues {
  nickname: string
  classId: ClassId
  avatarId: string
  accountType: AccountType
}

export function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ProfileFormValues
  submitLabel: string
  onSubmit: (values: ProfileFormValues) => Promise<void> | void
  onCancel?: () => void
}) {
  const [nickname, setNickname] = useState(initial?.nickname ?? '')
  const [classId, setClassId] = useState<ClassId>(initial?.classId ?? 'B4')
  const [avatarId, setAvatarId] = useState(initial?.avatarId ?? AVATARS[0].id)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const ids = useId()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const clean = nickname.trim()
    if (!clean) {
      setError('Please type a nickname.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmit({ nickname: clean, classId, avatarId, accountType: 'student' })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const previewName = nickname.trim() || 'New learner'

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor={`${ids}-nickname`}>Nickname</label>
        <input
          id={`${ids}-nickname`}
          className="input"
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          maxLength={MAX_NICKNAME_LENGTH}
          autoComplete="off"
          placeholder="e.g. Kofi, Ama, or a favourite name"
          aria-describedby={`${ids}-nickname-help`}
          required
        />
        <p id={`${ids}-nickname-help`} className="field__help">
          A nickname is enough. Please do not use a full name.
        </p>
      </div>

      <fieldset className="field">
        <legend>Class</legend>
        <div className="choice-row">
          {ACTIVE_CLASS_IDS.map((id) => (
            <label key={id} className={`choice-card${classId === id ? ' choice-card--selected' : ''}`}>
              <input
                type="radio"
                name={`${ids}-class`}
                value={id}
                checked={classId === id}
                onChange={() => setClassId(id)}
              />
              <span className="choice-card__title">{id}</span>
              <span className="choice-card__text">{CLASS_LABELS[id]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend>Avatar colour</legend>
        <div className="avatar-picker">
          {AVATARS.map((avatar) => (
            <label
              key={avatar.id}
              className={`avatar-picker__option${avatarId === avatar.id ? ' avatar-picker__option--selected' : ''}`}
              title={avatar.label}
            >
              <input
                type="radio"
                name={`${ids}-avatar`}
                value={avatar.id}
                checked={avatarId === avatar.id}
                onChange={() => setAvatarId(avatar.id)}
                className="sr-only"
              />
              <Avatar nickname={previewName} avatarId={avatar.id} size="sm" />
              <span className="sr-only">{avatar.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="profile-form__actions">
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
