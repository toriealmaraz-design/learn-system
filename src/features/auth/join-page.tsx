import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { StatusBlock } from '../../components/status-block'
import { lookupClassCode, submitJoinRequest } from '../../lib/pupil/client'
import './auth-screen.css'

type Step = 'code' | 'details' | 'review' | 'waiting'
const STEPS: { id: Step; label: string }[] = [
  { id: 'code', label: 'Class code' },
  { id: 'details', label: 'Your details' },
  { id: 'review', label: 'Review' },
  { id: 'waiting', label: 'Waiting' },
]

export function JoinPage() {
  const [step, setStep] = useState<Step>('code')
  const [classCode, setClassCode] = useState('')
  const [className, setClassName] = useState('')
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [guardianConsent, setGuardianConsent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const stepIndex = STEPS.findIndex((s) => s.id === step)

  async function onCode(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!classCode.trim()) { setError('Enter the class code your teacher gave you.'); return }
    setBusy(true)
    const res = await lookupClassCode(classCode)
    setBusy(false)
    if (!res.ok) { setError(res.error); return }
    setClassName(res.className)
    setStep('details')
  }

  function onDetails(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const cleanUsername = username.trim().toLowerCase()
    if (!fullName.trim()) { setError('Enter your full name.'); return }
    if (!cleanUsername) { setError('Choose a username.'); return }
    if (!/^[a-z0-9._-]{3,20}$/.test(cleanUsername)) { setError('Username must be 3–20 letters, numbers, dots, dashes or underscores. No spaces.'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setUsername(cleanUsername)
    setStep('review')
  }

  async function onSubmit() {
    setError('')
    if (!guardianConsent) { setError('Please confirm your parent or guardian agrees before sending.'); return }
    setBusy(true)
    const res = await submitJoinRequest({
      classCode: classCode.trim().toUpperCase(),
      fullName: fullName.trim(),
      username: username.trim(),
      password,
      guardianConsent: true,
    })
    setBusy(false)
    if (!res.ok) { setError(res.error); return }
    setStep('waiting')
  }

  return (
    <main id="main" className="page" style={{ maxWidth: 760 }}>
      <div className="stack">
        <p className="eyebrow">Join a class</p>
        <h1>Create your learner account</h1>
        <p className="muted">One step at a time. You can go back and change your details.</p>

        <ol className="row" aria-label="Progress" style={{ gap: 8, listStyle: 'none', padding: 0, margin: 0 }}>
          {STEPS.map((s, i) => (
            <li key={s.id} className={`pill ${i === stepIndex ? 'pill--brand' : i < stepIndex ? 'pill--success' : ''}`} aria-current={i === stepIndex ? 'step' : undefined}>
              {i + 1}. {s.label}
            </li>
          ))}
        </ol>

        {step === 'code' && (
          <Card>
            <form className="stack" onSubmit={onCode} noValidate>
              <div className="field">
                <label htmlFor="classCode">Class code</label>
                <p className="field__help">Your teacher will give you this code.</p>
                <input id="classCode" className="input" value={classCode} onChange={(e) => setClassCode(e.target.value)} placeholder="e.g. B4-K7M2" autoComplete="off" autoCapitalize="characters" spellCheck={false} required />
              </div>
              {error ? <p className="field__error" role="alert">{error}</p> : null}
              <div className="row">
                <button className="btn btn--primary" type="submit" disabled={busy}>{busy ? 'Checking...' : 'Continue'}</button>
                <Link className="btn btn--ghost" to="/signin">I already have an account</Link>
              </div>
            </form>
          </Card>
        )}

        {step === 'details' && (
          <Card>
            <form className="stack" onSubmit={onDetails} noValidate>
              <p className="pill pill--brand">Class: {className}</p>
              <div className="field">
                <label htmlFor="fullName">Full name</label>
                <input id="fullName" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required />
              </div>
              <div className="field">
                <label htmlFor="username">Username</label>
                <p className="field__help">Use 3–20 letters, numbers, dots, dashes or underscores. No spaces.</p>
                <input id="username" className="input" value={username} onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))} autoComplete="username" autoCapitalize="none" spellCheck={false} required />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <p className="field__help">At least 6 characters. Do not use your real email or phone number.</p>
                <div className="row" style={{ gap: 8, alignItems: 'flex-end' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <input id="password" className="input" type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
                  </div>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => setShowPw((v) => !v)} aria-pressed={showPw} aria-label={showPw ? 'Hide password' : 'Show password'}>
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              {error ? <p className="field__error" role="alert">{error}</p> : null}
              <div className="row">
                <button type="button" className="btn btn--secondary" onClick={() => { setError(''); setStep('code') }}>Back</button>
                <button className="btn btn--primary" type="submit">Review</button>
              </div>
            </form>
          </Card>
        )}

        {step === 'review' && (
          <Card className="stack">
            <h2 className="card__title">Review your details</h2>
            <p><strong>Class:</strong> {className} ({classCode.trim().toUpperCase()})</p>
            <p><strong>Full name:</strong> {fullName}</p>
            <p><strong>Username:</strong> {username}</p>
            <p><strong>Password:</strong> {showPw ? password : '••••••••'}</p>
            <button type="button" className="btn btn--ghost btn--sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShowPw((v) => !v)} aria-pressed={showPw}>
              {showPw ? 'Hide password' : 'Show password'}
            </button>
            <label className="check-row">
              <input
                type="checkbox"
                checked={guardianConsent}
                onChange={(event) => setGuardianConsent(event.target.checked)}
              />
              <span>My parent or guardian knows I am creating this account and agrees.</span>
            </label>
            {error ? <p className="field__error" role="alert">{error}</p> : null}
            <div className="row">
              <button type="button" className="btn btn--secondary" onClick={() => { setError(''); setStep('details') }}>Back</button>
              <button className="btn btn--primary" type="button" onClick={() => void onSubmit()} disabled={busy}>{busy ? 'Sending...' : 'Send request'}</button>
            </div>
          </Card>
        )}

        {step === 'waiting' && (
          <StatusBlock
            tone="default"
            title="Waiting for approval"
            message="Your request has been saved. Your guardian must agree, and I must approve your account before you can sign in. Ask your teacher when it is ready."
            action={<Link className="btn btn--secondary" to="/">Back to home</Link>}
          />
        )}
      </div>
    </main>
  )
}
