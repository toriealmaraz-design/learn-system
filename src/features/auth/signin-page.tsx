import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { pupilSignIn } from '../../lib/mocks/pupil-auth'

export function SignInPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setBusy(true)
    const res = await pupilSignIn(username, password)
    setBusy(false)
    if (!res.ok) setError(res.error)
  }

  return (
    <main id="main" className="page" style={{ maxWidth: 560 }}>
      <div className="stack">
        <p className="eyebrow">Pupil sign in</p>
        <h1>Welcome back</h1>
        <Card>
          <form className="stack" onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="row" style={{ gap: 8 }}>
                <input id="password" className="input" type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => setShowPw((v) => !v)} aria-pressed={showPw}>
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            {error ? <p className="field__error" role="alert">{error}</p> : null}
            <button className="btn btn--primary" type="submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
            <p className="muted">Forgot it? Ask your teacher.</p>
          </form>
        </Card>
        <p className="muted">New here? <Link to="/join">Join a class</Link></p>
        <p className="subtle"><Link to="/admin/signin">Admin sign in</Link></p>
      </div>
    </main>
  )
}
