import { Link } from 'react-router-dom'
import { ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { Icon, type IconName } from '../../components/icon'
import { SUBJECTS, TECH_TOOLS } from '../../content/catalog-meta'
import { useAuth } from '../../lib/auth/context'
import { useProfile } from '../../lib/profile-context'
import './landing.css'

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'book',
    title: 'Read, practise, remember',
    text: 'Short lessons explain a concept, then check understanding with friendly practice and spaced review.',
  },
  {
    icon: 'target',
    title: 'Made for two learners',
    text: 'Separate learner profiles for Basic 4 and JHS 1, with progress, streaks, badges and assignments that stay separate.',
  },
  {
    icon: 'wifiOff',
    title: 'Offline-first',
    text: 'Lessons and progress live on the device. The app works without internet after the first load.',
  },
  {
    icon: 'shield',
    title: 'Safe by default',
    text: 'No ads, no trackers, no public leaderboards. Children use nicknames only — no real names or school details.',
  },
  {
    icon: 'sliders',
    title: 'Parent controls',
    text: 'A parent area lets you review lessons, assign work, set goals, export backups and manage the account.',
  },
  {
    icon: 'cloud',
    title: 'Optional cloud sync',
    text: 'Connect your own Neon database for parent accounts and multi-device backup. Passwords are stored only as salted hashes.',
  },
]

const STEPS = [
  { title: 'Pick a learner', text: 'Choose Malvin or Mordecai (or add a learner) with a nickname and class.' },
  { title: 'Do one small lesson', text: 'Read/listen, answer practice questions, get feedback, and try again.' },
  { title: 'Grow over time', text: 'Daily goals, review reminders, badges and parent assignments keep learning steady.' },
]

export function LandingPage() {
  const { profile } = useProfile()
  const { parent } = useAuth()

  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="landing-hero__copy">
          <p className="eyebrow">Study Portal · Ghana Basic Education</p>
          <h1 className="landing-hero__title">
            A calm place for children to <span className="landing-hero__accent">learn every day</span>.
          </h1>
          <p className="landing-hero__lead">
            Short lessons, practice, read-aloud, and progress tracking for Ghana Basic 4 and JHS 1 (with the system ready to expand).
            Built to work offline, respect privacy, and help parents stay involved.
          </p>
          <div className="row landing-hero__actions">
            <ButtonLink to={profile ? '/home' : '/start'} size="lg" icon={<Icon name="play" size={18} />}>
              {profile ? `Continue as ${profile.nickname}` : 'Start learning'}
            </ButtonLink>
            <ButtonLink to="/start" variant="secondary" size="lg">
              Choose a learner
            </ButtonLink>
          </div>
          <div className="landing-hero__trust">
            <span><Icon name="wifiOff" size={16} /> Works offline</span>
            <span><Icon name="shield" size={16} /> No ads or trackers</span>
            <span><Icon name="checkCircle" size={16} /> Parent-managed</span>
          </div>
        </div>

        <div className="landing-hero__panel" aria-hidden="true">
          <div className="landing-mock">
            <div className="landing-mock__top">
              <span className="landing-mock__dot" />
              <span className="landing-mock__dot" />
              <span className="landing-mock__dot" />
              <span className="landing-mock__label">Today’s lesson</span>
            </div>
            <div className="landing-mock__body">
              <p className="landing-mock__eyebrow">Basic 4 · Science</p>
              <h2>Living and non-living things</h2>
              <p className="landing-mock__text">Read a short explanation, then answer 6 practice questions.</p>
              <div className="landing-mock__progress">
                <div className="landing-mock__progress-bar"><span style={{ width: '68%' }} /></div>
                <span>68% mastered</span>
              </div>
              <div className="landing-mock__cards">
                <div className="landing-mock__card">
                  <strong>Read</strong>
                  <span>Clear, child-friendly notes</span>
                </div>
                <div className="landing-mock__card">
                  <strong>Practice</strong>
                  <span>Feedback after every try</span>
                </div>
                <div className="landing-mock__card">
                  <strong>Review</strong>
                  <span>Come back at the right time</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section" aria-labelledby="features-heading">
        <div className="landing-section__head">
          <p className="eyebrow">Why it works</p>
          <h2 id="features-heading">Built for real learning, not distractions</h2>
          <p className="muted">Everything needed for a small home learning routine, with privacy and simplicity first.</p>
        </div>
        <div className="landing-grid">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="landing-feature">
              <div className="landing-feature__icon"><Icon name={feature.icon} size={22} /></div>
              <h3>{feature.title}</h3>
              <p className="muted">{feature.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="landing-section landing-section--split" aria-labelledby="subjects-heading">
        <div>
          <p className="eyebrow">Learning areas</p>
          <h2 id="subjects-heading">School subjects and tech skills</h2>
          <p className="muted">
            Structured 3-month term plans (starting with B4 and JHS 1), plus practical tech tracks for typing, coding, and data.
          </p>
          <div className="landing-subjects">
            {SUBJECTS.map((subject) => (
              <div key={subject.id} className="landing-subject">
                <Icon name={subject.icon} size={18} />
                <div>
                  <strong>{subject.name}</strong>
                  <p className="subtle">{subject.blurb}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Card className="landing-tech">
          <p className="eyebrow">Tech track</p>
          <h3>Learn by doing</h3>
          <ul className="landing-tech__list">
            {TECH_TOOLS.map((tool) => (
              <li key={tool.id}>
                <Icon name={tool.icon} size={18} />
                <span>
                  <strong>{tool.name}</strong>
                  <span className="subtle"> — {tool.levels.B4}</span>
                </span>
              </li>
            ))}
          </ul>
          <ButtonLink to="/start" variant="secondary">Explore the app</ButtonLink>
        </Card>
      </section>

      <section className="landing-section" aria-labelledby="how-heading">
        <div className="landing-section__head">
          <p className="eyebrow">How it works</p>
          <h2 id="how-heading">Simple routine, steady progress</h2>
        </div>
        <div className="landing-steps">
          {STEPS.map((step, index) => (
            <div key={step.title} className="landing-step">
              <div className="landing-step__num">{index + 1}</div>
              <h3>{step.title}</h3>
              <p className="muted">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section landing-cta" aria-labelledby="cta-heading">
        <div>
          <p className="eyebrow">Ready when you are</p>
          <h2 id="cta-heading">Start with one lesson today</h2>
          <p className="muted">
            No adverts. No tracking. Local-first by default. Optional parent account for cloud backup.
          </p>
        </div>
        <div className="row">
          <ButtonLink to="/start" size="lg" icon={<Icon name="arrowRight" size={18} />}>
            Open Study Portal
          </ButtonLink>
          <ButtonLink to="/account" variant="ghost" size="lg">
            {parent ? 'Manage account' : 'Parent account'}
          </ButtonLink>
        </div>
      </section>

      <footer className="landing-footer">
        <div>
          <strong>Study Portal</strong>
          <p className="subtle">For Ghana Basic Education learners. Built with care.</p>
        </div>
        <div className="landing-footer__links">
          <Link to="/start">Start learning</Link>
          <Link to="/curriculum">Curriculum plan</Link>
          <Link to="/account">Parent account</Link>
          <Link to="/parent">Parent area</Link>
          <Link to="/lms">Instructor LMS</Link>
        </div>
      </footer>
    </div>
  )
}
