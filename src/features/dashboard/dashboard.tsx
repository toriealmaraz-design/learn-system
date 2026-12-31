import { useState, useRef, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/icon'
import { ButtonLink } from '../../components/button'
import { Avatar } from '../../components/avatar'
import { useActiveProfile, useProfile } from '../../lib/profile-context'
import { useReviewCards, useActivity, useProgressMap, useCatalog } from '../../lib/storage/hooks'
import { todayKey } from '../../lib/dates'
import { computeCurrentStreak } from '../../lib/learning/streak'
import { getLocalPupilSession, signOutPupil } from '../../lib/pupil/session'
import { SUBJECTS } from '../../content/catalog-meta'
import { buildPath, summariseSubjectProgress } from '../../lib/learning/path'
import './dashboard.css'

export function Dashboard() {
  const [profileOpen, setProfileOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const { profile, profileId, settings } = useActiveProfile()
  const reviewCards = useReviewCards(profileId)
  const activity = useActivity(profileId)
  const progressMap = useProgressMap(profileId)
  const { publishedEntries: entries, ready } = useCatalog()

  const dueReview = reviewCards.filter((card) => card.dueAt <= todayKey()).length

  const streak = useMemo(() => {
    const dates = activity.map((a) => a.date)
    return computeCurrentStreak(dates, todayKey())
  }, [activity])

  const totalXp = useMemo(() => activity.reduce((sum, a) => sum + (a.xp || 0), 0), [activity])

  const subjectProgress = useMemo(() => {
    return SUBJECTS.map((subject) => {
      const units = ready
        ? buildPath(entries, { classId: profile.classId, subjectId: subject.id, progress: progressMap, unlockAll: settings.unlockAll })
        : []
      const summary = summariseSubjectProgress(units)
      return { subject, summary, hasLessons: summary.total > 0 }
    })
  }, [entries, profile.classId, progressMap, settings.unlockAll, ready])

  const firstOpenSubject = subjectProgress.find((s) => s.hasLessons && s.summary.completed < s.summary.total)?.subject.id
    ?? subjectProgress.find((s) => s.hasLessons)?.subject.id

  useEffect(() => {
    if (!profileOpen) return
    function onDocClick(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [profileOpen])

  useEffect(() => {
    if (!toolsOpen) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setToolsOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [toolsOpen])

  const { clearProfile } = useProfile()

  async function onSignOut() {
    await signOutPupil()
    clearProfile()
    window.location.assign('/signin')
  }

  return (
    <div className="flaevo-page">
      <header className="flaevo-topbar">
        <div className="flaevo-topbar__left">
          <span className="flaevo-topbar__brand">
            <img className="flaevo-topbar__mascot flaevo-mascot--animated" src="/cat-mascot.jpg" alt="" />
            <span className="flaevo-topbar__name">NexusLearn</span>
          </span>
        </div>
        <div className="flaevo-topbar__right">
          <span className="flaevo-stat" title="Day streak">
            <span aria-hidden="true">🔥</span> {streak}
          </span>
          <span className="flaevo-stat" title="Total XP">
            <span aria-hidden="true">⭐</span> {totalXp}
          </span>
          <button
            type="button"
            className="flaevo-iconbtn"
            aria-label="Open tools menu"
            aria-expanded={toolsOpen}
            onClick={() => setToolsOpen((v) => !v)}
          >
            <Icon name="more" size={18} />
          </button>
          <div className="flaevo-profilewrap" ref={profileRef}>
            <button
              type="button"
              className="flaevo-avatar flaevo-avatar--btn"
              onClick={() => setProfileOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              aria-label="Your profile"
            >
              <Avatar nickname={profile.nickname} avatarId={profile.avatarId} size="sm" />
            </button>
            {profileOpen ? (
              <div className="flaevo-profilemenu" role="menu">
                <div className="flaevo-profilemenu__head">
                  <Avatar nickname={profile.nickname} avatarId={profile.avatarId} size="md" />
                  <div>
                    <p className="flaevo-profilemenu__name">{profile.nickname}</p>
                    <p className="flaevo-profilemenu__meta">Joined {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
                <Link to="/profile" className="flaevo-profilemenu__item" role="menuitem" onClick={() => setProfileOpen(false)}>Your profile</Link>
                <Link to="/settings" className="flaevo-profilemenu__item" role="menuitem" onClick={() => setProfileOpen(false)}>Settings</Link>
                <Link to="/admin/ai-settings" className="flaevo-profilemenu__item" role="menuitem" onClick={() => setProfileOpen(false)}>AI settings</Link>
                {getLocalPupilSession() ? (
                  <button type="button" className="flaevo-profilemenu__item flaevo-profilemenu__item--danger" role="menuitem" onClick={() => void onSignOut()}>Sign out</button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <main className="page stack" style={{ maxWidth: 760, margin: '0 auto', width: '100%' }}>
        <section className="flaevo-greetcard" aria-labelledby="dashboard-greeting">
          <img className="flaevo-mascot flaevo-mascot--animated" src="/cat-mascot.jpg" alt="" />
          <div className="flaevo-greetcard__body">
            <h1 id="dashboard-greeting" className="flaevo-greettitle">
              Welcome back, <span className="flaevo-name">{profile.nickname}</span>!
            </h1>
            <p className="flaevo-greetlead">
              {profile.classId} · pick a subject and keep your streak going.
            </p>
          </div>
        </section>

        {dueReview > 0 ? (
          <section className="flaevo-card flaevo-reviewcard" aria-labelledby="review-heading">
            <div className="flaevo-card__head">
              <span aria-hidden="true">🧠</span>
              <h2 id="review-heading">Review</h2>
            </div>
            <p className="flaevo-muted">
              {dueReview} card{dueReview === 1 ? '' : 's'} due today.
            </p>
            <ButtonLink to="/review" variant="secondary" className="flaevo-reviewcard__cta">
              Start review <span aria-hidden="true">›</span>
            </ButtonLink>
          </section>
        ) : null}

        <section className="duo-stage" aria-labelledby="subjects-heading">
          <div className="duo-pathwrap">
            <h2 id="subjects-heading" className="flaevo-block__title" style={{ margin: '8px 0 16px', textAlign: 'center' }}>Your subjects</h2>
            <div className="duo-path" role="list">
              <svg className="duo-path__line" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
                <path d="M50,0 C20,125 80,125 50,250 C20,375 80,375 50,500 C20,625 80,625 50,750 C20,875 80,875 50,1000" fill="none" stroke="var(--border-strong)" strokeWidth="6" strokeLinecap="round" strokeDasharray="10 14" />
              </svg>
              {subjectProgress.map(({ subject, summary, hasLessons }, index) => {
                const side = index % 2 === 0 ? 'left' : 'right'
                return (
                  <div key={subject.id} className={`duo-row duo-row--${side}`} role="listitem">
                    <Link
                      to={`/subject/${subject.id}`}
                      className={`duo-node duo-node--${subject.accent}`}
                      aria-label={`${subject.name}. ${hasLessons ? `${summary.completed} of ${summary.total} lessons done` : 'Lessons coming soon'}.`}
                    >
                      <span className="duo-node__icon" aria-hidden="true">
                        <Icon name={subject.icon} size={32} />
                      </span>
                      <span className="duo-node__name">{subject.name}</span>
                      {hasLessons ? (
                        <span className="duo-node__progress">{summary.completed}/{summary.total}</span>
                      ) : (
                        <span className="duo-node__progress">Soon</span>
                      )}
                      {hasLessons ? (
                        <span className="duo-node__bar" aria-hidden="true">
                          <span
                            className="duo-node__barfill"
                            style={{ width: `${summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0}%` }}
                          />
                        </span>
                      ) : null}
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>
          <aside className="duo-mascot" aria-hidden="true">
            <img className="flaevo-mascot flaevo-mascot--animated" src="/cat-mascot.jpg" alt="" />
            <p className="duo-mascot__bubble">Keep going!</p>
          </aside>
        </section>

        <div className="flaevo-pills" style={{ justifyContent: 'center' }}>
          <ButtonLink to={firstOpenSubject ? `/subject/${firstOpenSubject}` : '/tech'} variant="primary" className="flaevo-pill">
            Continue learning
          </ButtonLink>
          <ButtonLink to="/tech" variant="secondary" className="flaevo-pill">Tech track</ButtonLink>
          <ButtonLink to="/courses" variant="secondary" className="flaevo-pill">Courses</ButtonLink>
        </div>
      </main>

      {toolsOpen ? (
        <>
          <button
            type="button"
            className="flaevo-tools-backdrop"
            aria-label="Close tools menu"
            onClick={() => setToolsOpen(false)}
          />
          <aside className="flaevo-toolsdrawer" aria-label="Extra features">
            <div className="flaevo-toolsdrawer__head">
              <h2>Extra features</h2>
              <button type="button" className="flaevo-collapse" aria-label="Close tools menu" onClick={() => setToolsOpen(false)}>×</button>
            </div>
            <nav className="flaevo-featurelist" aria-label="Study tools">
              {[
                { icon: 'review', title: 'Review', sub: 'Your cards, due today', to: '/review', color: 'blue' },
                { icon: 'target', title: 'Quiz me', sub: 'On a topic', to: '/quiz', color: 'green' },
                { icon: 'sparkles', title: 'AI tutor', sub: 'Ask anything', to: '/ai', color: 'green' },
                { icon: 'terminal', title: 'Tech track', sub: 'Typing, coding, data', to: '/tech', color: 'blue' },
                { icon: 'book', title: 'Courses', sub: 'Your courses', to: '/courses', color: 'green' },
                { icon: 'trophy', title: 'Certificates', sub: 'Earned certificates', to: '/certificates', color: 'orange' },
                { icon: 'target', title: 'Progress', sub: 'Learning progress', to: '/progress', color: 'blue' },
                { icon: 'star', title: 'Badges', sub: 'Earned achievements', to: '/badges', color: 'orange' },
                { icon: 'clock', title: 'Focus timer', sub: 'Stay on task', to: '/focus', color: 'orange' },
              ].map((item) => (
                <ButtonLink key={item.title + item.to} to={item.to} variant="ghost" className="flaevo-featureitem" onClick={() => setToolsOpen(false)}>
                  <span className={`flaevo-featureicon flaevo-featureicon--${item.color}`} aria-hidden="true">
                    <Icon name={item.icon as any} size={18} />
                  </span>
                  <span className="flaevo-featuretext">
                    <span className="flaevo-featuretitle">{item.title}</span>
                    <span className="flaevo-featuresub">{item.sub}</span>
                  </span>
                  <span className="flaevo-chevron" aria-hidden="true">›</span>
                </ButtonLink>
              ))}
            </nav>
          </aside>
        </>
      ) : null}
    </div>
  )
}