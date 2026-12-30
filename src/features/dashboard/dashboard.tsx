import { expansionCall } from '../../lib/expansion/client'
import { getLocalPupilSession } from '../../lib/pupil/session'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/icon'
import { ButtonLink } from '../../components/button'
import { Card, CardLink } from '../../components/card'
import { SUBJECTS, TECH_TOOLS } from '../../content/catalog-meta'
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
  const { publishedEntries: entries, ready } = useCatalog()
  const progressMap = useProgressMap(profileId)
  useEffect(() => {
    if (!getLocalPupilSession() || !ready) return
    const rows = Object.values(progressMap).filter(p => p !== undefined)
    void expansionCall('progress', { completed: rows.filter(p => p.completed).map(p => p.lessonId), mastered: rows.filter(p => p.mastered).map(p => p.lessonId) }).catch(() => { /* Offline learning is not blocked by optional progress sync. */ })
  }, [progressMap, ready])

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

  const [showTour, setShowTour] = useState(() => !localStorage.getItem(`tour:${profileId}`))

  function dismissTour() {
    localStorage.setItem(`tour:${profileId}`, '1')
    setShowTour(false)
  }

  function submitAsk(event: React.FormEvent) {
    event.preventDefault()
    navigate('/ai')
  }

  return (
    <div className="page dashboard dashboard--flaevo">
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
              <Icon name="star" size={18} />
              <h2 id="league-heading">Last week's League</h2>
            </div>
            <p className="flaevo-muted">Study once to join this week.</p>
          </section>
        </aside>

        {/* Center column */}
        <main className="flaevo-col flaevo-col--center" aria-label="Main study area">
          <section className="flaevo-greetcard" aria-labelledby="dashboard-greeting">
            <div className="flaevo-mascot" aria-hidden="true">NL</div>
            <div className="flaevo-greetcard__body">
              <h1 id="dashboard-greeting" className="flaevo-greettitle">
                Welcome, <span className="flaevo-name">{profile.nickname}</span>! I'm NexusLearn.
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
              aria-label="Ask NexusLearn"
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
          <div className="flaevo-row">
            <ButtonLink to={continueHref} size="lg">Continue learning</ButtonLink>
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
              <ButtonLink to="/courses" variant="ghost" className="flaevo-addlink">Add &gt;</ButtonLink>
            </div>
          </section>

          {/* Keep existing feature sections below the Flaevo layout for routes/tests. */}
          <section className="dashboard__section" aria-labelledby="subjects-heading">
            <div className="dashboard__section-head">
              <div>
                <p className="eyebrow">Learning</p>
                <h2 id="subjects-heading">Subjects</h2>
              </div>
            </div>
            {!ready ? (
              <p className="muted" role="status">Loading lessons…</p>
            ) : (
              <div className="card-grid">
                {subjectSummaries.map(({ subject, summary }) => {
                  const isEmpty = summary.total === 0
                  return (
                    <CardLink
                      key={subject.id}
                      to={`/subject/${subject.id}`}
                      className={`subject-card subject-card--${subject.accent}`}
                      aria-label={`${subject.name}${isEmpty ? ', lessons coming soon' : `, ${summary.completed} of ${summary.total} lessons done`}`}
                    >
                      <span className="subject-card__icon" aria-hidden="true">
                        <Icon name={subject.icon} size={24} />
                      </span>
                      <span className="subject-card__name">{subject.name}</span>
                      {isEmpty ? (
                        <span className="subject-card__meta">Lessons coming soon</span>
                      ) : (
                        <span className="subject-card__meta">
                          {summary.completed} of {summary.total} lessons done
                        </span>
                      )}
                    </CardLink>
                  )
                })}
              </div>
            )}
          </section>

          <section className="dashboard__section" aria-labelledby="tech-heading">
            <div className="dashboard__section-head">
              <div>
                <p className="eyebrow">Technology</p>
                <h2 id="tech-heading">Tech track</h2>
              </div>
            </div>
            <div className="card-grid">
              {TECH_TOOLS.map((tool) => (
                <CardLink
                  key={tool.id}
                  to={tool.path}
                  className="subject-card subject-card--accent"
                  aria-label={tool.name}
                >
                  <span className="subject-card__icon" aria-hidden="true">
                    <Icon name={tool.icon} size={24} />
                  </span>
                  <span className="subject-card__name">{tool.name}</span>
                  <span className="subject-card__meta">{tool.levels[profile.classId]}</span>
                </CardLink>
              ))}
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

      {/* Tour modal kept */}
      {showTour ? (
        <Card className="stack" role="dialog" aria-labelledby="tour-title">
          <p className="eyebrow">Welcome</p>
          <h2 id="tour-title">A quick start</h2>
          <p className="muted">Choose a subject, read the lesson, then practise. Use <strong>Read aloud</strong> if you want to listen. You can change voice and speed in Settings.</p>
          <div className="row">
            <ButtonLink to="/settings" variant="secondary" onClick={dismissTour}>Test read-aloud</ButtonLink>
            <button className="btn btn--primary" type="button" onClick={dismissTour}>Start learning</button>
            <button className="btn btn--ghost" type="button" onClick={dismissTour}>Skip</button>
          </div>
        </Card>
      ) : null}
    </div>
  )
}
