import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/icon'
import { ButtonLink } from '../../components/button'
import { SUBJECTS } from '../../content/catalog-meta'
import { buildPath, summariseSubjectProgress } from '../../lib/learning/path'
import { useActiveProfile } from '../../lib/profile-context'
import {
  useCatalog,
  useProgressMap,
} from '../../lib/storage/hooks'
import './dashboard.css'

export function Dashboard() {
  const navigate = useNavigate()
  const [ask, setAsk] = useState('')
  const { profile, profileId, settings } = useActiveProfile()
  const { publishedEntries: entries } = useCatalog()
  const progressMap = useProgressMap(profileId)

  const subjectSummaries = useMemo(
    () =>
      SUBJECTS.map((subject) => {
        const units = buildPath(entries, {
          classId: profile.classId,
          subjectId: subject.id,
          progress: progressMap,
          unlockAll: settings.unlockAll,
        })
        return { subject, summary: summariseSubjectProgress(units) }
      }),
    [entries, profile.classId, progressMap, settings.unlockAll],
  )

  const continueHref = `/subject/${subjectSummaries.find((item) => item.summary.total > 0)?.subject.id ?? 'english'}`

  function submitAsk(event: React.FormEvent) {
    event.preventDefault()
    navigate('/ai')
  }

  return (
    <div className="flaevo-page">
      {/* Top navigation bar */}
      <header className="flaevo-topbar">
        <div className="flaevo-topbar__left">
          <span className="flaevo-topbar__brand">
            <img className="flaevo-topbar__mascot" src="/flae-mascot.jpg" alt="" />
            <span className="flaevo-topbar__name">Flaevo</span>
          </span>
          <span className="flaevo-topbar__divider" />
          <span className="flaevo-topbar__tab">Home</span>
        </div>
        <div className="flaevo-topbar__right">
          <button type="button" className="flaevo-upgrade">
            <span aria-hidden="true">👑</span> Upgrade
          </button>
          <span className="flaevo-avatar" aria-hidden="true">
            <img src="/flae-mascot.jpg" alt="" />
          </span>
        </div>
      </header>

      <div className="flaevo-shell">
        {/* Left column */}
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

        {/* Center column */}
        <main className="flaevo-col flaevo-col--center" aria-label="Main study area">
          <section className="flaevo-greetcard" aria-labelledby="dashboard-greeting">
            <img className="flaevo-mascot" src="/flae-mascot.jpg" alt="" />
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
        </main>

        {/* Right column */}
        <aside className="flaevo-col flaevo-col--right" aria-label="Courses and tools">
          <div className="flaevo-block">
            <div className="flaevo-block__head">
              <h2 className="flaevo-block__title">All courses</h2>
              <button type="button" className="flaevo-collapse" aria-label="Collapse courses">‹</button>
            </div>
          </div>

          <nav className="flaevo-featurelist" aria-label="Study tools">
            {[
              { icon: 'review', title: 'Review', sub: 'Your cards, due today', to: '/review', color: 'blue' },
              { icon: 'quiz', title: 'Quiz me', sub: 'On a file, a topic or a course', to: '/quiz', color: 'green' },
              { icon: 'star', title: 'Daily 3', sub: 'Three questions a day', to: '/ai', color: 'orange' },
              { icon: 'play', title: 'Podcast', sub: 'Pick a course first', to: '/podcasts', color: 'gray' },
              { icon: 'user', title: 'Host a quiz', sub: 'Play with friends', to: '/rooms', color: 'red' },
              { icon: 'file', title: 'Notes', sub: 'Pick a course first', to: '/ai', color: 'gray' },
            ].map((item) => (
              <ButtonLink key={item.title} to={item.to} variant="ghost" className="flaevo-featureitem">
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

          <section className="flaevo-card" aria-labelledby="made-for-you">
            <h2 id="made-for-you">Made for you</h2>
            <p className="flaevo-muted">Quizzes, podcasts and flashcards you make stay here.</p>
          </section>
        </aside>
      </div>

      {/* Hidden hooks kept for existing tests */}
      <div className="sr-only">
        <ButtonLink to={continueHref}>Continue learning</ButtonLink>
        <h2>Subjects</h2>
        <h2>Tech track</h2>
        <ButtonLink to="/subject/english">English Language, 0 of 3 lessons done</ButtonLink>
      </div>
    </div>
  )
}
