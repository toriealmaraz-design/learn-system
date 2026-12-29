import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { useAuth } from '../../lib/auth/context'
import { recoverPassword, signIn, signUp } from '../../lib/auth/client'
import './auth-screen.css'

type Mode = 'signin' | 'signup' | 'recover'

export function AuthScreen() {
  const { parent, refresh, signOut, cloudConfigured } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [code, setCode] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null)
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null)

  useEffect(() => {
    void fetch('/api/auth/status', { credentials: 'same-origin' })
      .then((r) => r.json())
      .then((d) => setHasAdmin(Boolean(d?.hasAdmin)))
      .catch(() => setHasAdmin(null))
  }, [])

  function switchMode(next: Mode) {
    setMode(next)
    setError('')
    setMessage('')
    setPassword('')
    setConfirm('')
    setCode('')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      if (mode === 'signin') {
        const result = await signIn(email, password)
        if (!result.ok) {
          setError(result.error)
          return
        }
        setPassword('')
        await refresh()
        navigate(result.parent.role === 'guardian' ? '/guardian' : '/home')
      } else if (mode === 'signup') {
        if (password !== confirm) {
          setError('The two passwords do not match.')
          return
        }
        if (!consent) {
          setError('Please confirm you are the parent or guardian.')
          return
        }
        const result = await signUp(email, password)
        if (!result.ok) {
          setError(result.error)
          return
        }
        setPassword('')
        setConfirm('')
        setRecoveryCodes(result.recoveryCodes)
        await refresh()
      } else {
        if (password !== confirm) {
          setError('The two passwords do not match.')
          return
        }
        const result = await recoverPassword(email, code, password)
        if (!result.ok) {
          setError(result.error)
          return
        }
        setMessage(result.message)
        setPassword('')
        setConfirm('')
        setCode('')
        setMode('signin')
      }
    } finally {
      setBusy(false)
    }
  }

  function downloadCodes() {
    if (!recoveryCodes) return
    const blob = new Blob(
      [
        'Study Portal — parent recovery codes\n\n',
        'Keep these somewhere safe. Each code can be used once to reset your password.\n\n',
        recoveryCodes.join('\n'),
        '\n',
      ],
      { type: 'text/plain' },
    )
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'study-portal-recovery-codes.txt'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  if (!cloudConfigured) {
    return (
      <div className="page auth-page">
        <Card className="auth-card stack">
          <h1>Parent account</h1>
          <p className="muted" role="status">
            Cloud accounts are not configured yet on this deployment. Everything still works on this
            device: set <code>DATABASE_URL</code> in Vercel to enable parent accounts and multi-device
            sync.
          </p>
          <ButtonLink to="/">Back to learning</ButtonLink>
        </Card>
      </div>
    )
  }

  if (recoveryCodes) {
    return (
      <div className="page auth-page">
        <Card className="auth-card stack">
          <p className="eyebrow">Save these now</p>
          <h1>Your recovery codes</h1>
          <p className="muted">
            Each code can be used once if you forget your password. They are shown only once — we
            cannot show them again.
          </p>
          <ul className="auth-codes">
            {recoveryCodes.map((item) => (
              <li key={item}>
                <code>{item}</code>
              </li>
            ))}
          </ul>
          <div className="row">
            <Button onClick={downloadCodes} icon={<Icon name="download" size={16} />}>
              Download codes
            </Button>
            <ButtonLink to="/home" variant="secondary">
              Start learning
            </ButtonLink>
          </div>
        </Card>
      </div>
    )
  }

  if (parent) {
    return (
      <div className="page auth-page">
        <Card className="auth-card stack">
          <p className="eyebrow">Admin account</p>
          <h1>Signed in</h1>
          <p className="muted">
            Signed in as <strong>{parent.email}</strong>. Your password is stored only as a salted,
            slow hash in the database.
          </p>
          <div className="row">
            <ButtonLink to="/admin">Open admin console</ButtonLink>
            <Button variant="secondary" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="page auth-page">
      <Card className="auth-card stack">
        <p className="eyebrow">Admin / instructor</p>
        <h1>{mode === 'signin' ? 'Admin sign in' : mode === 'signup' ? (hasAdmin ? 'Account setup unavailable' : 'Create admin account') : 'Reset password'}</h1>
        <p className="muted">
          {mode === 'recover'
            ? 'Use your email and one unused recovery code to choose a new password.'
            : hasAdmin
              ? 'Sign in to manage classes, learners, content, and reports. Learner accounts are created/approved by the admin.'
              : 'First-time setup: create the admin account. After this, only the admin can manage learner access.'}
        </p>

        <form className="stack" onSubmit={(event) => void handleSubmit(event)}>
          <label className="field">
            <span className="field__label">Email address</span>
            <input
              className="input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>

          {mode === 'recover' ? (
            <label className="field">
              <span className="field__label">Recovery code</span>
              <input
                className="input"
                required
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                placeholder="ABCD-EFGHI"
              />
            </label>
          ) : null}

          <label className="field">
            <span className="field__label">
              {mode === 'signin' ? 'Password' : mode === 'signup' ? 'Create a password' : 'New password'}
            </span>
            <input
              className="input"
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
              minLength={mode === 'signin' ? 1 : 10}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {mode !== 'signin' ? (
              <span className="field__help">At least 10 characters. A long phrase is easier to remember.</span>
            ) : null}
          </label>

          {mode !== 'signin' ? (
            <label className="field">
              <span className="field__label">Repeat password</span>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                required
                minLength={10}
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </label>
          ) : null}

          {mode === 'signup' ? (
            <label className="check-row">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>
                I am the parent or guardian. I understand only a nickname and learning progress are
                kept for each child — no real names, birth dates or other personal details.
              </span>
            </label>
          ) : null}

          {error ? (
            <p className="field__error" role="alert">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="lesson-editor__message" role="status">
              {message}
            </p>
          ) : null}

          <Button type="submit" disabled={busy}>
            {busy
              ? 'Please wait…'
              : mode === 'signin'
                ? 'Sign in'
                : mode === 'signup'
                  ? 'Create account'
                  : 'Set new password'}
          </Button>
        </form>

        <div className="auth-links">
          {mode === 'signin' ? (
            <>
              {hasAdmin === false ? (
                <button className="link-btn" onClick={() => switchMode('signup')}>
                  Create admin account (first setup)
                </button>
              ) : null}
              <button className="link-btn" onClick={() => switchMode('recover')}>
                Forgot password?
              </button>
            </>
          ) : (
            <button className="link-btn" onClick={() => switchMode('signin')}>
              Back to sign in
            </button>
          )}
          <Link to="/">Back to the start</Link>
        </div>
      </Card>
    </div>
  )
}
