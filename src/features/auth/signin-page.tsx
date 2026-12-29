import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { Tabs, TabPanel } from '../../components/tabs'
import { signIn as adminSignIn } from '../../lib/auth/client'
import { useAuth } from '../../lib/auth/context'
import { submitJoinRequest } from '../../lib/pupil/client'
import { ensureLocalProfileForPupil } from '../../lib/pupil/local-profile'
import { saveLocalPupilSession } from '../../lib/pupil/session'
import './auth-screen.css'

const LEVELS = [
  { id: 'B1', label: 'Primary 1 (Basic 1)' },
  { id: 'B2', label: 'Primary 2 (Basic 2)' },
  { id: 'B3', label: 'Primary 3 (Basic 3)' },
  { id: 'B4', label: 'Primary 4 (Basic 4)' },
  { id: 'B5', label: 'Primary 5 (Basic 5)' },
  { id: 'B6', label: 'Primary 6 (Basic 6)' },
  { id: 'B7', label: 'JHS 1 (Basic 7)' },
  { id: 'B8', label: 'JHS 2 (Basic 8)' },
  { id: 'B9', label: 'JHS 3 (Basic 9)' },
  { id: 'SHS1', label: 'SHS 1' },
  { id: 'SHS2', label: 'SHS 2' },
  { id: 'SHS3', label: 'SHS 3' },
] as const

const SUBJECTS = ['Maths', 'English', 'Science', 'Computing'] as const

const GOALS = [
  { id: 'catch-up', label: 'Catch up on topics I missed' },
  { id: 'practice', label: 'Practise and get better' },
  { id: 'get-ahead', label: 'Get ahead of my class' },
  { id: 'explore', label: 'Explore and learn new things' },
] as const

const USERNAME_RE = /^[a-z0-9._-]{3,20}$/

/** One sign-in / sign-up page for learners and admins. No class codes, no extra screens. */
export function SignInPage() {
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState<'signin' | 'signup'>(searchParams.get('tab') === 'signup' ? 'signup' : 'signin')
  const { refresh } = useAuth()

  // Sign in
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [signInError, setSignInError] = useState('')
  const [signInBusy, setSignInBusy] = useState(false)

  // Create account
  const [fullName, setFullName] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [level, setLevel] = useState<string>('B4')
  const [subjects, setSubjects] = useState<string[]>(['Maths'])
  const [goal, setGoal] = useState<string>('practice')
  const [guardianConsent, setGuardianConsent] = useState(false)
  const [signUpError, setSignUpError] = useState('')
  const [signUpNotice, setSignUpNotice] = useState('')
  const [signUpBusy, setSignUpBusy] = useState(false)
  const [showPw, setShowPw] = useState(false)

  async function onSubmitSignIn(e: FormEvent) {
    e.preventDefault()
    const value = identifier.trim()
    if (!value || !password) { setSignInError('Enter your username or email and password.'); return }
    setSignInError('')
    setSignInBusy(true)
    try {
      if (value.includes('@')) {
        const result = await adminSignIn(value, password)
        if (!result.ok) {
          setSignInError(result.error || 'Email or password is not right.')
          setSignInBusy(false)
          return
        }
        await refresh()
        window.location.assign(result.parent.role === 'guardian' ? '/guardian' : '/admin/index.html')
        return
      }

      const res = await fetch('/api/pupil/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: value, password }),
        credentials: 'same-origin',
      })
      const data = await res.json()
      if (!res.ok) {
        setSignInError(
          res.status === 503
            ? 'Sign-in needs an internet connection. You can still use a learner profile on this device.'
            : /approval/i.test(data.error || '')
              ? 'Your account is waiting for admin approval. Please sign in again once approved.'
              : data.error || 'Username or password is not right.',
        )
        setSignInBusy(false)
        return
      }
      await ensureLocalProfileForPupil(data.pupil)
      saveLocalPupilSession({
        id: data.pupil.id,
        username: data.pupil.username,
        fullName: data.pupil.fullName ?? data.pupil.username,
        level: data.pupil.level ?? 'B4',
        subjects: data.pupil.subjects ?? [],
        goal: data.pupil.goal ?? '',
      })
      // Existing learners go straight to the dashboard. Onboarding is never forced again.
      window.location.assign('/home')
    } catch {
      setSignInError('Could not sign in. Please try again.')
      setSignInBusy(false)
    }
  }

  async function onSubmitSignUp(e: FormEvent) {
    e.preventDefault()
    const username = newUsername.trim().toLowerCase()
    if (!fullName.trim()) { setSignUpError('Enter your full name.'); return }
    if (!USERNAME_RE.test(username)) { setSignUpError('Username must be 3–20 letters, numbers, dots, dashes or underscores.'); return }
    if (newPassword.length < 6) { setSignUpError('Password must be at least 6 characters.'); return }
    if (!guardianConsent) { setSignUpError('Please confirm your parent or guardian agrees.'); return }

    setSignUpError('')
    setSignUpBusy(true)
    const res = await submitJoinRequest({
      fullName: fullName.trim(),
      username,
      password: newPassword,
      guardianConsent: true,
      level,
      subjects,
      goal,
    })
    setSignUpBusy(false)
    if (!res.ok) { setSignUpError(res.error); return }
    setIdentifier(username)
    setPassword('')
    setSignUpNotice('Account created! An admin will review it soon — come back and sign in once approved.')
    setMode('signin')
  }

  function toggleSubject(id: string) {
    setSubjects((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]))
  }

  return (
    <main id="main" className="page auth-page">
      <div className="auth-shell">
        <aside className="auth-aside">
          <Link to="/" className="brand" aria-label="Study Portal home">
            <span className="brand__mark" aria-hidden="true">S</span>
            <span className="brand__word">Study<span className="brand__word-accent">Portal</span></span>
          </Link>
          <div className="auth-aside__copy">
            <p className="eyebrow">Your learning space</p>
            <p className="auth-aside__title">Learn it. Try it. Remember it.</p>
            <p className="auth-aside__text">Short lessons, practice with feedback, and review that helps you remember. Built for phones and slow connections.</p>
          </div>
          <ul className="auth-aside__list">
            <li><Icon name="book" size={18} /><span>Lessons from Primary 1 to SHS 3</span></li>
            <li><Icon name="target" size={18} /><span>Maths, English, Science and Computing</span></li>
            <li><Icon name="trophy" size={18} /><span>Practice, tests and certificates</span></li>
          </ul>
        </aside>
        <div className="auth-panel">
          <div className="auth-panel__head">
            <p className="eyebrow">Welcome</p>
            <h1>Sign in or create an account</h1>
            <p className="muted">No class code needed. Learners use a username. Teachers and admins use an email.</p>
          </div>

          <Card className="stack">
          <Tabs
            label="Account"
            idPrefix="auth"
            value={mode}
            onChange={(id) => { setMode(id as 'signin' | 'signup'); setSignInError(''); setSignUpError('') }}
            tabs={[
              { id: 'signin', label: 'Sign in' },
              { id: 'signup', label: 'Create account' },
            ]}
          />

          {signUpNotice ? (
            <div className="notice" role="status">
              <p className="notice__title">You're all set</p>
              <p>{signUpNotice}</p>
            </div>
          ) : null}

          {mode === 'signin' && (
          <TabPanel idPrefix="auth" id="signin">
            <form className="stack" onSubmit={(e) => void onSubmitSignIn(e)}>
              <div className="field">
                <label htmlFor="auth-identifier">Username or adult email</label>
                <input
                  id="auth-identifier"
                  className="input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                  placeholder="e.g. ama.m or teacher@example.org"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="auth-password">Password</label>
                <div className="row" style={{ gap: 8, alignItems: 'flex-end' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <input
                      id="auth-password"
                      className="input"
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </div>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => setShowPw((v) => !v)} aria-pressed={showPw}>
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              {signInError ? <p className="field__error" role="alert">{signInError}</p> : null}
              <button className="btn btn--primary" type="submit" disabled={signInBusy}>
                {signInBusy ? 'Signing in...' : 'Sign in'}
              </button>
              <p className="subtle" style={{ margin: 0 }}>Learners use their username; teachers and admins use their email.</p>
            </form>
          </TabPanel>
          )}

          {mode === 'signup' && (
          <TabPanel idPrefix="auth" id="signup">
            <form className="stack" onSubmit={(e) => void onSubmitSignUp(e)} noValidate>
              <div className="field">
                <label htmlFor="signup-name">Full name</label>
                <input
                  id="signup-name"
                  className="input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  placeholder="e.g. Ama Mensah"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="signup-username">Username</label>
                <p className="field__help">3–20 letters, numbers, dots, dashes or underscores. No spaces.</p>
                <input
                  id="signup-username"
                  className="input"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value.replace(/\s/g, ''))}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="e.g. ama.m"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="signup-password">Password</label>
                <p className="field__help">At least 6 characters.</p>
                <input
                  id="signup-password"
                  className="input"
                  type={showPw ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <details>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>A few quick questions (optional)</summary>
                <div className="stack" style={{ marginTop: 12 }}>
                  <fieldset className="field">
                    <legend>What level are you learning at?</legend>
                    <div className="choice-row">
                      {LEVELS.map((l) => (
                        <label key={l.id} className={`choice-card${level === l.id ? ' choice-card--selected' : ''}`}>
                          <input type="radio" name="level" value={l.id} checked={level === l.id} onChange={() => setLevel(l.id)} />
                          <span className="choice-card__title">{l.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className="field">
                    <legend>Which subjects do you want to focus on?</legend>
                    <div className="choice-row">
                      {SUBJECTS.map((s) => (
                        <label key={s} className={`choice-card${subjects.includes(s) ? ' choice-card--selected' : ''}`}>
                          <input type="checkbox" checked={subjects.includes(s)} onChange={() => toggleSubject(s)} />
                          <span className="choice-card__title">{s}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="field">
                    <label htmlFor="signup-goal">What's your main goal?</label>
                    <select id="signup-goal" className="select" value={goal} onChange={(e) => setGoal(e.target.value)}>
                      {GOALS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
                    </select>
                  </div>
                </div>
              </details>

              <label className="check-row">
                <input type="checkbox" checked={guardianConsent} onChange={(e) => setGuardianConsent(e.target.checked)} />
                <span>My parent or guardian knows I am creating this account and agrees.</span>
              </label>
              {signUpError ? <p className="field__error" role="alert">{signUpError}</p> : null}
              <button className="btn btn--primary" type="submit" disabled={signUpBusy}>
                {signUpBusy ? 'Creating account...' : 'Create account'}
              </button>
              <p className="subtle" style={{ margin: 0 }}>An admin reviews new accounts before first sign-in.</p>
            </form>
          </TabPanel>
          )}
          </Card>
          <Link className="auth-panel__back" to="/"><Icon name="arrowLeft" size={16} /> Back to home</Link>
        </div>
      </div>
    </main>
  )
}
