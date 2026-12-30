import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Icon } from '../../components/icon'
import { ButtonLink } from '../../components/button'
import { Avatar } from '../../components/avatar'
import { useActiveProfile, useProfile } from '../../lib/profile-context'
import { useReviewCards } from '../../lib/storage/hooks'
import { todayKey } from '../../lib/dates'
import { getLocalPupilSession, signOutPupil } from '../../lib/pupil/session'
import './dashboard.css'

export function Dashboard() {
  const navigate = useNavigate()
  const [ask, setAsk] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const { profile, profileId } = useActiveProfile()
  const reviewCards = useReviewCards(profileId)
  const dueReview = reviewCards.filter((card) => card.dueAt <= todayKey()).length
  const nextReviewDue = reviewCards.map((card) => card.dueAt).filter(Boolean).sort()[0]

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

  function submitAsk(event: React.FormEvent) {
    event.preventDefault()
    navigate('/ai')
  }

  return (
    <div className="flaevo-page">
      <header className="flaevo-topbar">
        <div className="flaevo-topbar__left">
          <span className="flaevo-topbar__brand">
            <img className="flaevo-topbar__mascot flaevo-mascot--animated" src="/cat-mascot.jpg" alt="" />
            <span className="flaevo-topbar__name">Flaevo</span>
          </span>
          <span className="flaevo-topbar__divider" />
          <span className="flaevo-topbar__tab">Home</span>
        </div>
        <div className="flaevo-topbar__right">
          <button type="button" className="flaevo-upgrade">
            <span aria-hidden="true">👑</span> Upgrade
          </button>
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
                <button type="button" className="flaevo-profilemenu__item" role="menuitem" onClick={() => setProfileOpen(false)}>Subscription</button>
                {getLocalPupilSession() ? (
                  <button type="button" className="flaevo-profilemenu__item flaevo-profilemenu__item--danger" role="menuitem" onClick={() => void onSignOut()}>Sign out</button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="flaevo-shell">
        <aside className="flaevo-col flaevo-col--left" aria-label="Courses and league">
          <section className="flaevo-block">
            <div className="flaevo-block__head">
              <h2 className="flaevo-block__title">Courses</h2>
              <button type="button" className="flaevo-collapse" aria-label="Collapse courses">‹</button>
            </div>
            <ButtonLink to="/courses" variant="ghost" className="flaevo-addcourse">
              <Icon name="plus" size={16} /> Add your first course
            </ButtonLink>
          </section>

          <section className="flaevo-card flaevo-leaguecard" aria-labelledby="league-heading">
            <div className="flaevo-card__head">
              <span aria-hidden="true">🏆</span>
              <h2 id="league-heading">Last week's League</h2>
            </div>
            <ul className="flaevo-league">
              <li>
                <span className="flaevo-league__rank">1</span>
                <span className="flaevo-league__avatar" aria-hidden="true">P</span>
                <span className="flaevo-league__name">Prax</span>
                <span className="flaevo-league__xp">435 XP</span>
              </li>
              <li>
                <span className="flaevo-league__rank">2</span>
                <span className="flaevo-league__avatar" aria-hidden="true">B</span>
                <span className="flaevo-league__name">Brain</span>
                <span className="flaevo-league__xp">346 XP</span>
              </li>
              <li>
                <span className="flaevo-league__rank">3</span>
                <span className="flaevo-league__avatar" aria-hidden="true">A</span>
                <span className="flaevo-league__name">Appiah</span>
                <span className="flaevo-league__xp">299 XP</span>
              </li>
            </ul>
            <p className="flaevo-muted">Study once to join this week.</p>
          </section>
        </aside>

        <main className="flaevo-col flaevo-col--center" aria-label="Main study area">
          <section className="flaevo-greetcard" aria-labelledby="dashboard-greeting">
            <img className="flaevo-mascot flaevo-mascot--animated" src="/cat-mascot.jpg" alt="" />
            <div className="flaevo-greetcard__body">
              <h1 id="dashboard-greeting" className="flaevo-greettitle">
                Welcome, <span className="flaevo-name">{profile.nickname}</span>! I'm Flae.
              </h1>
              <p className="flaevo-greetlead">
                Tell me what you're studying, or drop in your slides and I'll teach them to you.
              </p>
            </div>
          </section>

          <form className="flaevo-askbar" onSubmit={submitAsk}>
            <input
              type="text"
              value={ask}
              onChange={(event) => setAsk(event.target.value)}
              placeholder="Ask anything, paste a question, or drop in your slides..."
              aria-label="Ask Flaevo"
            />
            <div className="flaevo-askbar__tools">
              <button type="button" className="flaevo-iconbtn" aria-label="Add attachment">+</button>
              <ButtonLink to="/courses" variant="secondary" className="flaevo-coursepill">
                <Icon name="book" size={14} /> No course yet <span aria-hidden="true">▾</span>
              </ButtonLink>
              <span className="flaevo-askbar__spacer" />
              <button type="button" className="flaevo-iconbtn" aria-label="Microphone">🎤</button>
              <button type="button" className="flaevo-talkbtn">Talk</button>
              <button type="submit" className="flaevo-submit" aria-label="Submit">↑</button>
            </div>
          </form>

          <div className="flaevo-pills">
            <ButtonLink to="/ai" variant="secondary" className="flaevo-pill">
              📷 Snap a question
            </ButtonLink>
            <ButtonLink to="/ai" variant="secondary" className="flaevo-pill">
              🎓 Teach me a JHS or SHS topic
            </ButtonLink>
          </div>

          <section className="flaevo-getstarted" aria-labelledby="getstarted-heading">
            <p className="flaevo-getstarted__meta">Get started · 0 of 3 · about 10 min</p>
            <div className="flaevo-getstarted__row">
              <div className="flaevo-getstarted__left">
                <span className="flaevo-fileicon" aria-hidden="true">📄</span>
                <div>
                  <p className="flaevo-getstarted__title">Add your first course</p>
                  <p className="flaevo-muted">drop your slides, or pick a topic</p>
                </div>
              </div>
              <ButtonLink to="/courses" variant="ghost" className="flaevo-getstarted__add">
                Add <span aria-hidden="true">›</span>
              </ButtonLink>
            </div>
          </section>

          <section className="flaevo-card flaevo-reviewcard" aria-labelledby="review-heading">
            <div className="flaevo-card__head">
              <span aria-hidden="true">🧠</span>
              <h2 id="review-heading">Review</h2>
            </div>
            {dueReview > 0 ? (
              <>
                <p className="flaevo-muted">
                  {dueReview} card{dueReview === 1 ? '' : 's'} due today. A quick review now moves them further away.
                </p>
                <ButtonLink to="/review" variant="secondary" className="flaevo-reviewcard__cta">
                  Start review <span aria-hidden="true">›</span>
                </ButtonLink>
              </>
            ) : (
              <>
                <p className="flaevo-muted">
                  Nothing to review right now. When you miss a question in a lesson, it comes here the next day.
                  Answering it correctly moves it further away: 1 day, then 3 days, then 7 days, then 14 days.
                  A wrong answer brings it back to tomorrow.
                </p>
                {nextReviewDue ? (
                  <p className="flaevo-muted" style={{ fontWeight: 600 }}>
                    Next review due {nextReviewDue}.
                  </p>
                ) : null}
              </>
            )}
          </section>

          <section className="flaevo-card" aria-labelledby="progress-heading">
            <div className="flaevo-card__head">
              <span aria-hidden="true">📊</span>
              <h2 id="progress-heading">Your progress</h2>
            </div>
            <p className="flaevo-muted">Keep your streak alive. Open your progress page for full details.</p>
            <ButtonLink to="/progress" variant="secondary" className="flaevo-reviewcard__cta">Open progress <span aria-hidden="true">›</span></ButtonLink>
          </section>

          <section className="flaevo-card" aria-labelledby="tech-heading">
            <div className="flaevo-card__head">
              <span aria-hidden="true">⌨️</span>
              <h2 id="tech-heading">Tech track</h2>
            </div>
            <p className="flaevo-muted">Typing, coding and data labs for your class.</p>
            <ButtonLink to="/tech" variant="secondary" className="flaevo-reviewcard__cta">Open tech track <span aria-hidden="true">›</span></ButtonLink>
          </section>

          <section className="flaevo-card" aria-labelledby="courses-heading">
            <div className="flaevo-card__head">
              <span aria-hidden="true">📚</span>
              <h2 id="courses-heading">Courses</h2>
            </div>
            <p className="flaevo-muted">Free YouTube courses from class 1 to SHS 3.</p>
            <ButtonLink to="/courses" variant="secondary" className="flaevo-reviewcard__cta">Browse courses <span aria-hidden="true">›</span></ButtonLink>
          </section>

          <section className="flaevo-card" aria-labelledby="badges-heading">
            <div className="flaevo-card__head">
              <span aria-hidden="true">🏅</span>
              <h2 id="badges-heading">Badges</h2>
            </div>
            <p className="flaevo-muted">See the badges you have earned.</p>
            <ButtonLink to="/badges" variant="secondary" className="flaevo-reviewcard__cta">Open badges <span aria-hidden="true">›</span></ButtonLink>
          </section>

        </main>

        <aside className="flaevo-col flaevo-col--right" aria-label="Courses and tools">
          <div className="flaevo-block">
            <div className="flaevo-block__head">
              <h2 className="flaevo-block__title">All courses</h2>
              <button type="button" className="flaevo-collapse" aria-label="Collapse courses">‹</button>
            </div>
          </div>


          <section className="flaevo-card" aria-labelledby="made-for-you">
            <h2 id="made-for-you">Made for you</h2>
            <p className="flaevo-muted">Quizzes, podcasts and flashcards you make stay here.</p>
          </section>
        </aside>
      </div>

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
                { icon: 'target', title: 'Quiz me', sub: 'On a file, a topic or a course', to: '/quiz', color: 'green' },
                { icon: 'sparkles', title: 'Daily 3', sub: 'Three questions a day', to: '/ai', color: 'orange' },
                { icon: 'volume', title: 'Podcast', sub: 'Pick a course first', to: '/podcasts', color: 'gray' },
                { icon: 'user', title: 'Host a quiz', sub: 'Play with friends', to: '/rooms', color: 'red' },
                { icon: 'file', title: 'Notes', sub: 'Pick a course first', to: '/ai', color: 'gray' },
                { icon: 'clock', title: 'Focus timer', sub: 'Stay on task', to: '/focus', color: 'orange' },
                { icon: 'terminal', title: 'Tech track', sub: 'Typing, coding, data', to: '/tech', color: 'blue' },
                { icon: 'book', title: 'Courses', sub: 'Your enrolled courses', to: '/courses', color: 'green' },
                { icon: 'trophy', title: 'Certificates', sub: 'Your earned certificates', to: '/certificates', color: 'orange' },
                { icon: 'download', title: 'Offline packs', sub: 'Study without internet', to: '/offline-packs', color: 'gray' },
                { icon: 'target', title: 'Progress', sub: 'Your learning progress', to: '/progress', color: 'blue' },
                { icon: 'star', title: 'Badges', sub: 'Earned achievements', to: '/badges', color: 'orange' },
                { icon: 'sparkles', title: 'AI tutor', sub: 'Ask anything', to: '/ai', color: 'green' },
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
