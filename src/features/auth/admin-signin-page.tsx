import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Card } from '../../components/card'
import { useAuth } from '../../lib/auth/context'
import { signIn } from '../../lib/auth/client'

export function AdminSignInPage() {
  const { cloudConfigured, ready, parent, refresh } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (ready && cloudConfigured && parent) return <Navigate to="/admin" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(''); setBusy(true)
    const result = await signIn(email, password)
    if (!result.ok) {
      setBusy(false)
      setError(result.error || 'Could not sign in.')
      return
    }
    await refresh()
    setBusy(false)
    navigate('/admin')
  }

  return (
    <main id="main" className="page" style={{ maxWidth: 560 }}>
      <div className="stack">
        <p className="eyebrow">Admin</p>
        <h1>Admin sign in</h1>
        <p className="muted">This sign-in is for the teacher or administrator only.</p>

        {ready && !cloudConfigured ? (
          <Card className="stack">
            <p className="field__error" role="status">Cloud sign-in is not set up on this server.</p>
            <Link className="btn btn--secondary" to="/">Back to home</Link>
          </Card>
        ) : (
          <Card>
            <form className="stack" onSubmit={onSubmit}>
              <div className="field">
                <label htmlFor="admin-email">Email</label>
                <input id="admin-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
              </div>
              <div className="field">
                <label htmlFor="admin-password">Password</label>
                <div className="row" style={{ gap: 8, alignItems: 'flex-end' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <input id="admin-password" className="input" type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
                  </div>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => setShowPw((v) => !v)} aria-pressed={showPw} aria-label={showPw ? 'Hide password' : 'Show password'}>
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              {error ? <p className="field__error" role="alert">{error}</p> : null}
              <button className="btn btn--primary" type="submit" disabled={busy || !ready}>{busy ? 'Signing in...' : 'Sign in'}</button>
            </form>
          </Card>
        )}

        <p className="muted"><Link to="/">Back to home</Link></p>
      </div>
    </main>
  )
}
