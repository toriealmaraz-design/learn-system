import { useState, useEffect, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'

const LEVELS = [
  { id: 'B4', label: 'Basic 4' },
  { id: 'B7', label: 'JHS 1 (Basic 7)' },
] as const

const SUBJECTS = ['Maths', 'English', 'Science', 'Computing'] as const

const GOALS = [
  { id: 'catch-up', label: 'Catch up on topics I missed' },
  { id: 'practice', label: 'Practise and get better' },
  { id: 'get-ahead', label: 'Get ahead of my class' },
  { id: 'explore', label: 'Explore and learn new things' },
] as const

const USERNAME_RE = /^[a-z0-9._-]{3,20}$/

export function CompleteOnboardingPage() {
  // Restore from localStorage if available (for pupils returned from sign-in without onboarding data)
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('study-portal:pupil-onboarding-temp') || 'null')
    if (stored) {
      // we'll just use the stored values directly; clear after read
      localStorage.removeItem('study-portal:pupil-onboarding-temp')
    }
  }, [])

  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [level, setLevel] = useState<string>('B4')
  const [subjects, setSubjects] = useState<string[]>(['Maths'])
  const [goal, setGoal] = useState<string>('practice')
  const [guardianConsent, setGuardianConsent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function toggleSubject(id: string) {
    setSubjects((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const value = username.trim().toLowerCase()
    if (!fullName.trim()) { setError('Enter your full name.'); return }
    if (!USERNAME_RE.test(value)) { setError('Username must be 3–20 letters, numbers, dots, dashes or underscores.'); return }
    if (!guardianConsent) { setError('Please confirm your parent or guardian agrees.'); return }

    setError('')
    setBusy(true)
    // Save onboarding data to localStorage (pupil session)
    localStorage.setItem('study-portal:pupil-onboarding', JSON.stringify({
      fullName, username, level, subjects, goal, guardianConsent
    }))
    window.location.assign('/home')
  }

  return (
    <main id="main" className="page auth-page" style={{ maxWidth: 560 }}>
      <div className="stack">
        <p className="eyebrow">Study Portal</p>
        <h1>Complete Your Profile</h1>
        <p className="muted">Your account is ready! Let us set up your learning preferences.</p>

        <Card className="stack">
          <form className="stack" onSubmit={(e) => void onSubmit(e)} noValidate>
            <div className="field">
              <label htmlFor="complete-name">Full name</label>
              <input
                id="complete-name"
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                placeholder="e.g. Ama Mensah"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="complete-username">Username</label>
              <p className="field__help">3–20 letters, numbers, dots, dashes or underscores. No spaces.</p>
              <input
                id="complete-username"
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="e.g. ama.m"
                required
              />
            </div>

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
              <label htmlFor="complete-goal">What's your main goal?</label>
              <select id="complete-goal" className="select" value={goal} onChange={(e) => setGoal(e.target.value)}>
                {GOALS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
              </select>
            </div>

            <label className="check-row">
              <input type="checkbox" checked={guardianConsent} onChange={(e) => setGuardianConsent(e.target.checked)} />
              <span>My parent or guardian knows I am setting up my account and agrees.</span>
            </label>
            {error ? <p className="field__error" role="alert">{error}</p> : null}
            <button className="btn btn--primary" type="submit" disabled={busy}>Save and Continue</button>
          </form>
        </Card>

        <p className="muted" style={{ margin: 0 }}>
          Already have an account? <Link to="/signin">Sign in</Link>
        </p>
      </div>
    </main>
  )
}
