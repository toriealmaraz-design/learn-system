import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/avatar'
import { ButtonLink } from '../../components/button'
import { Modal } from '../../components/modal'
import { Icon } from '../../components/icon'
import { CLASS_LABELS } from '../../content/classes'
import { useProfile } from '../../lib/profile-context'
import { useAuth } from '../../lib/auth/context'
import { createProfile } from '../../lib/storage/profiles'
import { ProfileForm, type ProfileFormValues } from './profile-form'
import './profile-picker.css'

export function ProfilePicker() {
  const { profiles, selectProfile, ready } = useProfile()
  const { parent, cloudConfigured } = useAuth()
  const navigate = useNavigate()
  const [adding, setAdding] = useState(false)

  function choose(profileId: string) {
    selectProfile(profileId)
    navigate('/home')
  }

  async function handleCreate(values: ProfileFormValues) {
    const profile = await createProfile(values)
    setAdding(false)
    choose(profile.id)
  }

  const isEmpty = ready && (profiles?.length ?? 0) === 0

  return (
    <div className="picker page">
      <div className="picker__intro">
        <p className="eyebrow">Study Portal</p>
        <h1 className="picker__title">
          {isEmpty ? 'Let’s set up this device' : 'Who is learning today?'}
        </h1>
        <p className="picker__lead">
          {isEmpty
            ? 'Add the first learner. Everything is saved on this device, and a parent account is optional.'
            : 'Pick a learner to carry on. Progress is saved on this device; a parent account adds cloud backup.'}
        </p>
        <p className="subtle">
          {parent ? (
            <>
              Cloud account: <strong>{parent.email}</strong> · <Link to="/account">Manage account</Link>
            </>
          ) : cloudConfigured ? (
            <>
              Learning works offline. <Link to="/account">Parent sign in / create account</Link> for
              multi-device backup.
            </>
          ) : null}
        </p>
      </div>

      {!ready ? (
        <p className="muted" role="status">
          Loading learners…
        </p>
      ) : null}

      {isEmpty ? (
        <div className="card picker__setup">
          <ProfileForm submitLabel="Start learning" onSubmit={handleCreate} />
        </div>
      ) : null}

      {profiles && profiles.length > 0 ? (
        <>
          <ul className="picker__grid">
            {profiles.map((profile) => (
              <li key={profile.id}>
                <button
                  type="button"
                  className="picker__profile"
                  onClick={() => choose(profile.id)}
                >
                  <Avatar nickname={profile.nickname} avatarId={profile.avatarId} size="lg" />
                  <span className="picker__name">{profile.nickname}</span>
                  <span className="picker__class">{profile.classId} · {CLASS_LABELS[profile.classId]}</span>
                  <span className="picker__go">
                    Start <Icon name="arrowRight" size={16} />
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="picker__profile picker__profile--add"
                onClick={() => setAdding(true)}
              >
                <span className="picker__plus" aria-hidden="true">
                  <Icon name="plus" size={26} />
                </span>
                <span className="picker__name">Add a learner</span>
                <span className="picker__class">Another child on this device</span>
              </button>
            </li>
          </ul>

          <div className="picker__footer">
            <ButtonLink to="/parent" variant="ghost" icon={<Icon name="shield" size={18} />}>
              Parent area
            </ButtonLink>
          </div>
        </>
      ) : null}

      {isEmpty ? (
        <div className="picker__footer">
          <Link to="/parent">Parent area</Link>
        </div>
      ) : null}

      <div className="picker__note">
        <Icon name="lock" size={16} />
        <span>No adverts, no tracking. Child profiles use nicknames only. Works without internet once opened.</span>
      </div>

      {profiles && profiles.length > 0 ? (
        <Modal open={adding} onClose={() => setAdding(false)} title="Add a learner">
          <ProfileForm
            submitLabel="Add learner"
            onSubmit={handleCreate}
            onCancel={() => setAdding(false)}
          />
        </Modal>
      ) : null}
    </div>
  )
}
