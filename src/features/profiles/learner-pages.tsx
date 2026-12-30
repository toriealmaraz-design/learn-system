import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { Avatar } from '../../components/avatar'
import { updateProfile } from '../../lib/storage/profiles'
import { ProgressBar } from '../../components/progress-bar'
import { SUBJECTS } from '../../content/catalog-meta'
import { CLASS_LABELS } from '../../content/classes'
import { BADGES } from '../../lib/learning/badges'
import { buildPath, summariseSubjectProgress } from '../../lib/learning/path'
import { computeCurrentStreak } from '../../lib/learning/streak'
import { useActiveProfile, useProfile } from '../../lib/profile-context'
import { getLocalPupilSession } from '../../lib/pupil/session'
import { activeDatesFrom } from '../../lib/storage/activity'
import { useActivity, useBadgeRecords, useCatalog, useProgressMap } from '../../lib/storage/hooks'
import { saveAppSettings, saveProfileSettings } from '../../lib/storage/settings'
import { useReadAloud } from '../../lib/tts'
import { todayKey } from '../../lib/dates'

export function ProgressPage() {
  const { profile, profileId, settings } = useActiveProfile()
  const { publishedEntries: entries } = useCatalog()
  const progressMap = useProgressMap(profileId)
  const activity = useActivity(profileId)
  const xp = activity.reduce((s, d) => s + d.xp, 0)
  const streak = computeCurrentStreak(activeDatesFrom(activity), todayKey())
  const summaries = useMemo(() => SUBJECTS.map((subject) => {
    const units = buildPath(entries, { classId: profile.classId, subjectId: subject.id, progress: progressMap, unlockAll: settings.unlockAll })
    return { subject, summary: summariseSubjectProgress(units) }
  }), [entries, profile.classId, progressMap, settings.unlockAll])

  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="Progress" title="Your progress" actions={<><Link className="btn btn--secondary btn--sm" to="/badges">See badges</Link><Link className="btn btn--ghost btn--sm" to="/profile">Profile</Link></>} />
      <div className="card-grid">
        <Card><p className="eyebrow">XP</p><p className="hero__goal-count">{xp}</p><p className="muted">Total points earned</p></Card>
        <Card><p className="eyebrow">Streak</p><p className="hero__goal-count">{streak} day{streak === 1 ? '' : 's'}</p><p className="muted">Keep learning a little each day.</p></Card>
      </div>
      <section className="stack">
        <h2>Subjects</h2>
        <div className="card-grid">
          {summaries.map(({ subject, summary }) => (
            <Card key={subject.id} className="stack">
              <h3 className="card__title">{subject.name}</h3>
              <p className="muted">{summary.completed} of {summary.total} lessons done · {summary.mastered} mastered</p>
              <ProgressBar value={summary.completed} max={Math.max(1, summary.total)} label={`${subject.name} progress`} />
              <Link className="btn btn--secondary btn--sm" to={`/subject/${subject.id}`}>Open subject</Link>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}

export function BadgesPage() {
  const { profileId } = useActiveProfile()
  const records = useBadgeRecords(profileId)
  const earned = new Set(records.map((r) => r.badgeId))
  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="Badges" title="Your badges" subtitle="Badges show effort and progress. Keep going." />
      <div className="card-grid">
        {BADGES.map((badge) => {
          const has = earned.has(badge.id)
          return (
            <Card key={badge.id} className="stack" style={{ opacity: has ? 1 : 0.7 }}>
              <p className="eyebrow">{has ? 'Earned' : 'Not yet'}</p>
              <h2 className="card__title">{badge.name}</h2>
              <p className="muted">{badge.description}</p>
            </Card>
          )
        })}
      </div>
    </main>
  )
}

export function ProfilePage() {
  const { profile, profileId } = useActiveProfile()
  const { clearProfile } = useProfile()
  const activity = useActivity(profileId)
  const badgeRecords = useBadgeRecords(profileId)
  const xp = activity.reduce((s, d) => s + d.xp, 0)
  const streak = computeCurrentStreak(activeDatesFrom(activity), todayKey())
  const focusMinutes = Math.round(activity.reduce((s, d) => s + (d.activeMs ?? 0), 0) / 60000)
  const sessionsCount = activity.reduce((s, d) => s + (d.sessions ?? 0), 0)
  const LEVEL_SIZE = 100
  const level = Math.min(10, Math.floor(xp / LEVEL_SIZE) + 1)
  const xpIntoLevel = xp % LEVEL_SIZE
  const xpToNext = (level >= 10) ? 0 : (LEVEL_SIZE - xpIntoLevel)
  const levelTitles = ['Newcomer','Explorer','Learner','Practiser','Thinker','Solver','Scholar','Master','Champion','Legend']
  const levelTitle = levelTitles[Math.min(level - 1, levelTitles.length - 1)]
  const [nickname, setNickname] = useState(profile.nickname)
  const [avatarId, setAvatarId] = useState(profile.avatarId)
  const [gender, setGender] = useState<'male' | 'female'>(profile.avatarId.startsWith('female') ? 'female' : 'male')
  const [editMessage, setEditMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [shareCode, setShareCode] = useState('')
  const [shareBusy, setShareBusy] = useState(false)
  const [shareMessage, setShareMessage] = useState('')
  const [mates, setMates] = useState<string[]>(() => {
    try { const raw = localStorage.getItem(`study-mates:${profileId}`); return raw ? JSON.parse(raw) : [] } catch { return [] }
  })
  const [mateInput, setMateInput] = useState('')
  const pupilSession = getLocalPupilSession()
  // Sync study mates with the server when the learner is signed in.
  useEffect(() => {
    if (!pupilSession) return
    let active = true
    void fetch('/api/study-mates', { credentials: 'same-origin' })
      .then((r) => r.json())
      .then((data: { ok?: boolean; mates?: { name: string }[] }) => {
        if (!active || !data.ok || !Array.isArray(data.mates)) return
        const names = data.mates.map((m) => m.name)
        setMates(names)
        try { localStorage.setItem(`study-mates:${profileId}`, JSON.stringify(names)) } catch { /* ignore storage errors */ }
      })
      .catch(() => { /* ignore network errors */ })
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId, pupilSession?.id])
  function addMate() {
    const name = mateInput.trim()
    if (!name) return
    if (mates.some((m) => m.toLowerCase() === name.toLowerCase())) { setMateInput(''); return }
    if (pupilSession) {
      void fetch('/api/study-mates', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username: name }),
      })
        .then((r) => r.json())
        .then((data: { ok?: boolean; mate?: { username: string } }) => {
          if (data.ok) {
            const next = [...mates, data.mate?.username ?? name]
            setMates(next)
            try { localStorage.setItem(`study-mates:${profileId}`, JSON.stringify(next)) } catch { /* ignore storage errors */ }
          } else {
            const next = [...mates, name]
            setMates(next)
            try { localStorage.setItem(`study-mates:${profileId}`, JSON.stringify(next)) } catch { /* ignore storage errors */ }
          }
        })
        .catch(() => {
          const next = [...mates, name]
          setMates(next)
          try { localStorage.setItem(`study-mates:${profileId}`, JSON.stringify(next)) } catch { /* ignore storage errors */ }
        })
      setMateInput('')
      return
    }
    const next = [...mates, name]
    setMates(next)
    localStorage.setItem(`study-mates:${profileId}`, JSON.stringify(next))
    setMateInput('')
  }
  function removeMate(name: string) {
    const next = mates.filter((m) => m !== name)
    setMates(next)
    try { localStorage.setItem(`study-mates:${profileId}`, JSON.stringify(next)) } catch { /* ignore storage errors */ }
    if (pupilSession) {
      void fetch('/api/study-mates', {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username: name }),
      }).catch(() => { /* ignore network errors */ })
    }
  }

  async function makeShareCode() {
    setShareBusy(true)
    setShareMessage('')
    try {
      const res = await fetch('/api/progress/share', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({}) })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) throw new Error(json.error || 'Could not create a share code.')
      setShareCode(json.code)
      setShareMessage('Share this code with a parent or guardian. They can open /share/' + json.code + ' to view your progress (read only).')
    } catch (e) {
      setShareMessage(e instanceof Error ? e.message : 'Could not create a share code.')
    } finally {
      setShareBusy(false)
    }
  }

  async function revokeShareCode() {
    if (!shareCode) return
    setShareBusy(true)
    try {
      await fetch('/api/progress/share', { method: 'DELETE', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: shareCode }) })
      setShareCode('')
      setShareMessage('Share code removed.')
    } finally {
      setShareBusy(false)
    }
  }

  return (
    <main id="main" className="page stack" style={{ maxWidth: 760 }}>
      <div style={{ background: 'linear-gradient(135deg, #58cc02 0%, #1cb0f6 100%)', borderRadius: 20, padding: 24, color: '#fff', marginBottom: 16 }}>
        <div className="row" style={{ alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Avatar nickname={profile.nickname} avatarId={profile.avatarId} size="lg" />
            <span style={{ position: 'absolute', bottom: -6, right: -6, background: '#ff9600', color: '#fff', borderRadius: 999, padding: '2px 8px', fontSize: 12, fontWeight: 700 }}>Lv {level}</span>
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, color: '#fff' }}>{profile.nickname}</h1>
            <p style={{ margin: 0, opacity: 0.9 }}>{CLASS_LABELS[profile.classId]} · {levelTitle}</p>
            <div style={{ marginTop: 8, height: 10, background: 'rgba(255,255,255,0.3)', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: `${(xpIntoLevel / LEVEL_SIZE) * 100}%`, height: '100%', background: '#fff' }} />
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.9 }}>{xp} XP · {xpToNext} XP to next level</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28 }}>🔥</div>
            <div style={{ fontWeight: 700 }}>{streak}</div>
            <div style={{ fontSize: 11, opacity: 0.9 }}>day streak</div>
          </div>
        </div>
      </div>
      <Card className="stack">
        <div className="card-grid">
          <Card><p className="eyebrow">XP</p><p className="hero__goal-count">{xp}</p></Card>
          <Card><p className="eyebrow">Streak</p><p className="hero__goal-count">{streak} day{streak === 1 ? '' : 's'}</p></Card>
          <Card><p className="eyebrow">Badges</p><p className="hero__goal-count">{badgeRecords.length}</p></Card>
          <Card><p className="eyebrow">Focus time</p><p className="hero__goal-count">{focusMinutes} min</p></Card>
          <Card><p className="eyebrow">Sessions</p><p className="hero__goal-count">{sessionsCount}</p></Card>
        </div>
        <p className="muted">Your progress is saved on this device and synced when online.</p>
        <div className="card-grid">
          <Card><p className="eyebrow">XP</p><p className="hero__goal-count">{xp}</p></Card>
          <Card><p className="eyebrow">Streak</p><p className="hero__goal-count">{streak} day{streak === 1 ? '' : 's'}</p></Card>
          <Card><p className="eyebrow">Badges</p><p className="hero__goal-count">{badgeRecords.length}</p></Card>
          <Card><p className="eyebrow">Focus time</p><p className="hero__goal-count">{focusMinutes} min</p></Card>
          <Card><p className="eyebrow">Sessions</p><p className="hero__goal-count">{sessionsCount}</p></Card>
        </div>
        <div className="row">
          <Link className="btn btn--secondary btn--sm" to="/progress">Progress</Link>
          <Link className="btn btn--secondary btn--sm" to="/badges">Badges</Link>
          <Link className="btn btn--secondary btn--sm" to="/settings">Settings</Link>
        </div>
        <button className="btn btn--secondary" type="button" onClick={clearProfile}>Sign out / Switch learner</button>
      </Card>
      <Card className="stack">
        <h2 className="card__title">Level and rewards</h2>
        <div className="row" style={{ alignItems: 'center', gap: 12 }}>
          <span className="pill pill--brand">Level {level}</span>
          <span className="muted">{levelTitle}</span>
        </div>
        <p className="muted" style={{ margin: 0 }}>{level >= 10 ? 'Max level reached.' : `${xpToNext} XP to level ${level + 1}`}</p>
        <ProgressBar value={xpIntoLevel} max={LEVEL_SIZE} label="Level progress" />
        <div className="card-grid">
          {[1,2,3,5,7,10].map((lvl) => (
            <Card key={lvl} style={{ opacity: level >= lvl ? 1 : 0.5 }}>
              <p className="eyebrow">{level >= lvl ? 'Unlocked' : 'Locked'}</p>
              <p className="card__title">Level {lvl} reward</p>
              <p className="muted">{lvl === 1 ? 'Starter badge' : lvl === 3 ? 'Star shades' : lvl === 5 ? 'Golden frame' : lvl === 7 ? 'Champion badge' : lvl === 10 ? 'Legend outfit' : 'Bonus XP'}</p>
            </Card>
          ))}
        </div>
      </Card>

      <Card className="stack">
        <h2 className="card__title">Study mates</h2>
        <p className="muted">Invite classmates to study together. Share your profile code and add theirs.</p>
        <div className="row" style={{ gap: 8 }}>
          <input className="input" placeholder="Mate name or code" value={mateInput} onChange={(e) => setMateInput(e.target.value)} />
          <button className="btn btn--primary btn--sm" type="button" onClick={addMate}>Add</button>
        </div>
        {mates.length === 0 ? <p className="muted">No mates yet. Add a classmate by name or share code.</p> : (
          <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 8 }}>
            {mates.map((m, i) => (
              <li key={i} className="row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', borderRadius: 10, background: 'var(--surface-2, #f1f5f9)' }}>
                <span className="pill pill--brand" style={{ margin: 0 }}>{m}</span>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => removeMate(m)} aria-label={`Remove ${m}`}>Remove</button>
              </li>
            ))}
          </ul>
        )}
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>Study mates are saved on this device. Share your profile code so a mate can add you.</p>
      </Card>

      <Card className="stack">
        <h2 className="card__title">Edit profile</h2>
        <label className="field">
          <span className="field__label">Nickname</span>
          <input className="input" value={nickname} maxLength={20} onChange={(e) => setNickname(e.target.value)} />
        </label>
        <div className="field">
          <span className="field__label">Avatar</span>
          <div className="row" style={{ gap: 8, marginBottom: 8 }}>
            <button type="button" className={`btn btn--sm ${gender === 'male' ? 'btn--primary' : 'btn--secondary'}`} onClick={() => setGender('male')}>Male</button>
            <button type="button" className={`btn btn--sm ${gender === 'female' ? 'btn--primary' : 'btn--secondary'}`} onClick={() => setGender('female')}>Female</button>
          </div>
          <div className="avatar-picker__grid" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', maxHeight: 220, overflowY: 'auto', padding: 4 }}>
            {(gender === 'male' ? ['male-1', 'male-2'] : ['female-1', 'female-2']).map((id) => (
              <button key={id} type="button" className={`btn btn--sm ${avatarId === id ? 'btn--primary' : 'btn--secondary'}`} onClick={() => setAvatarId(id)} style={{ padding: 4 }}>
                <Avatar nickname={nickname || profile.nickname} avatarId={id} size="lg" />
              </button>
            ))}
          </div>
        </div>
        <button className="btn btn--primary btn--sm" type="button" disabled={saving} onClick={async () => {
          setSaving(true)
          try {
            await updateProfile(profileId, { nickname, avatarId })
            setEditMessage('Saved.')
          } catch (e) {
            setEditMessage(e instanceof Error ? e.message : 'Could not save.')
          } finally {
            setSaving(false)
          }
        }}>{saving ? 'Saving…' : 'Save changes'}</button>
        {editMessage ? <p className="muted" role="status">{editMessage}</p> : null}
      </Card>

      <Card className="stack">
        <h2 className="card__title">Share progress (read only)</h2>
        <p className="muted">Create a code so a parent or guardian can view your progress without signing in. They open /share/CODE.</p>
        {shareCode ? (
          <>
            <p><strong>Code:</strong> {shareCode}</p>
            <p className="muted">Link: {window.location.origin}/share/{shareCode}</p>
            <div className="row">
              <button className="btn btn--secondary btn--sm" type="button" onClick={() => void revokeShareCode()} disabled={shareBusy}>Remove code</button>
            </div>
          </>
        ) : (
          <button className="btn btn--primary btn--sm" type="button" onClick={() => void makeShareCode()} disabled={shareBusy}>{shareBusy ? 'Creating…' : 'Create share code'}</button>
        )}
        {shareMessage ? <p className="muted" role="status">{shareMessage}</p> : null}
      </Card>
    </main>
  )
}

export function SettingsPage() {
  const { profile, profileId, settings } = useActiveProfile()
  const { appSettings, clearProfile } = useProfile()
  const signOut = async () => {
    try {
      const { signOutPupil } = await import('../../lib/pupil/session')
      await signOutPupil()
    } catch { /* ignore */ }
    clearProfile()
  }
  const { state, playText, stop } = useReadAloud()
  const [message, setMessage] = useState('')

  async function update(patch: Parameters<typeof saveProfileSettings>[1]) {
    await saveProfileSettings(profileId, patch)
    setMessage('Saved.')
    window.setTimeout(() => setMessage(''), 1500)
  }

  const [section, setSection] = useState('teaching')
  const sections = [
    { id: 'teaching', label: 'Teaching, memory, web search' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'reminders', label: 'Reminders, Daily 3' },
    { id: 'friends', label: 'Friends and League' },
    { id: 'others', label: 'What others see' },
    { id: 'look', label: 'Look and sound' },
    { id: 'account', label: 'Account' },
    { id: 'help', label: 'Help' },
  ]

  return (
    <main id="main" className="page stack" style={{ maxWidth: 960 }}>
      <p className="eyebrow">Settings</p>
      <h1>Settings</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 16 }}>
        <nav className="stack" aria-label="Settings sections" style={{ gap: 4 }}>
          {sections.map((s) => (
            <button key={s.id} type="button" className={`btn btn--sm ${section === s.id ? 'btn--primary' : 'btn--ghost'}`} style={{ textAlign: 'left', justifyContent: 'flex-start' }} onClick={() => setSection(s.id)}>{s.label}</button>
          ))}
        </nav>
        <div className="stack">
      {section === 'teaching' ? (
      <>
      <Card className="stack">
        <h2 className="card__title">Read aloud</h2>
        {!state.supported ? <p className="muted">Read-aloud is not available on this device.</p> : (
          <>
            <label className="field">
              <span>Voice</span>
              <select className="select" value={settings.ttsVoiceURI ?? ''} onChange={(e) => void update({ ttsVoiceURI: e.target.value || null })}>
                <option value="">Default voice</option>
                {state.voices.map((v) => <option key={v.uri} value={v.uri}>{v.name} ({v.lang})</option>)}
              </select>
            </label>
            <label className="field">
              <span>Speed</span>
              <select className="select" value={String(settings.ttsRate)} onChange={(e) => void update({ ttsRate: Number(e.target.value) })}>
                <option value="0.6">Very slow</option>
                <option value="0.8">Slow</option>
                <option value="1">Normal</option>
                <option value="1.2">Fast</option>
              </select>
            </label>
            <div className="row">
              <button className="btn btn--secondary btn--sm" type="button" onClick={() => playText('This is a read aloud test. You can change the voice and speed.', { rate: settings.ttsRate, voiceURI: settings.ttsVoiceURI, key: 'settings-test' })}>Test voice</button>
              <button className="btn btn--ghost btn--sm" type="button" onClick={stop}>Stop</button>
            </div>
          </>
        )}
      </Card>
      <Card className="stack">
        <h2 className="card__title">Learning</h2>
        <label className="field">
          <span>Daily goal (lessons)</span>
          <select className="select" value={String(settings.dailyGoal)} onChange={(e) => void update({ dailyGoal: Number(e.target.value) as 1 | 2 | 3 })}>
            {[1,2,3].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Text size</span>
          <select className="select" value={settings.textSize} onChange={(e) => void update({ textSize: e.target.value === 'large' ? 'large' : 'normal' })}>
            <option value="normal">Normal</option>
            <option value="large">Large</option>
          </select>
        </label>
        {message ? <p className="muted" role="status">{message}</p> : null}
      </Card>
      </>
      ) : null}
      {section === 'look' ? (
      <Card className="stack">
        <h2 className="card__title">Appearance</h2>
        <p className="muted">Choose light or dark mode. The choice applies across the whole portal.</p>
        <div className="row">
          <button className={`btn btn--sm ${appSettings.theme === 'light' ? 'btn--primary' : 'btn--secondary'}`} type="button" onClick={() => void saveAppSettings({ theme: 'light' })}>Light</button>
          <button className={`btn btn--sm ${appSettings.theme === 'dark' ? 'btn--primary' : 'btn--secondary'}`} type="button" onClick={() => void saveAppSettings({ theme: 'dark' })}>Dark</button>
        </div>
      </Card>
      ) : null}
      {section === 'account' ? (
      <Card className="stack">
        <h2 className="card__title">Account</h2>
        <p className="muted">Signed in as {profile.nickname} ({CLASS_LABELS[profile.classId]}).</p>
        <button className="btn btn--danger" type="button" onClick={() => void signOut()}>Log out</button>
      </Card>
      ) : null}
      {section === 'notifications' || section === 'reminders' || section === 'friends' || section === 'others' || section === 'help' ? (
        <Card className="stack">
          <h2 className="card__title">{sections.find((s) => s.id === section)?.label}</h2>
          <p className="muted">This section is coming soon.</p>
        </Card>
      ) : null}
        </div>
      </div>
    </main>
  )
}
