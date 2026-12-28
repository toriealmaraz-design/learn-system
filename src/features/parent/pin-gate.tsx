import { useId, useState, type FormEvent } from 'react'
import { Button } from '../../components/button'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { createSalt, hashPin, isValidPin, verifyPin } from '../../lib/parent/pin'
import { saveAppSettings } from '../../lib/storage/settings'

const UNLOCK_KEY = 'study-portal:parent-unlocked'

export function isParentUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(UNLOCK_KEY) === '1'
  } catch {
    return false
  }
}

export function setParentUnlocked(value: boolean): void {
  try {
    if (value) window.sessionStorage.setItem(UNLOCK_KEY, '1')
    else window.sessionStorage.removeItem(UNLOCK_KEY)
  } catch {
    // sessionStorage can be unavailable; the gate still works for this page view.
  }
}

type PinGateProps = {
  pinHash: string | null
  pinSalt: string | null
  onUnlock: () => void
  onCancel: () => void
}

export function PinGate({ pinHash, pinSalt, onUnlock, onCancel }: PinGateProps) {
  const pinSet = Boolean(pinHash && pinSalt)
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const ids = useId()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (!pinSet) {
        if (!isValidPin(pin)) {
          setError('Choose four digits, for example 2 4 6 8.')
          return
        }
        if (pin !== confirm) {
          setError('The two PINs do not match.')
          return
        }
        const salt = createSalt()
        const hash = await hashPin(pin, salt)
        await saveAppSettings({ parentPinHash: hash, parentPinSalt: salt })
        onUnlock()
        return
      }

      const ok = await verifyPin(pin, pinSalt ?? '', pinHash ?? '')
      if (!ok) {
        setError('That PIN is not right. Try again.')
        setPin('')
        return
      }
      onUnlock()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page parent-gate">
      <Card className="parent-gate__card">
        <span className="parent-gate__icon" aria-hidden="true">
          <Icon name="shield" size={28} />
        </span>
        <h1>{pinSet ? 'Parent area' : 'Set a parent PIN'}</h1>
        <p className="muted">
          {pinSet
            ? 'Enter the four-digit PIN to open the parent area.'
            : 'Choose a four-digit PIN. You will type it each time you open the parent area.'}
        </p>
        <form className="profile-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor={`${ids}-pin`}>{pinSet ? 'PIN' : 'New PIN'}</label>
            <input
              id={`${ids}-pin`}
              className="input parent-gate__input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
              required
            />
          </div>
          {!pinSet ? (
            <div className="field">
              <label htmlFor={`${ids}-confirm`}>Type the PIN again</label>
              <input
                id={`${ids}-confirm`}
                className="input parent-gate__input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                value={confirm}
                onChange={(event) => setConfirm(event.target.value.replace(/\D/g, '').slice(0, 4))}
                required
              />
            </div>
          ) : null}
          {error ? (
            <p className="field__error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="profile-form__actions">
            <Button variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Checking…' : pinSet ? 'Unlock' : 'Save PIN'}
            </Button>
          </div>
        </form>
        <p className="subtle parent-gate__note">
          This PIN only stops children wandering into these settings by accident. It is not real
          security: anyone who can use this browser’s settings can get past it.
        </p>
      </Card>
    </div>
  )
}
