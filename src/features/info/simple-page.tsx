import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'

export function PrivacyPage() {
  return (
    <main id="main" className="page stack" style={{ maxWidth: 800 }}>
      <PageHeader eyebrow="Privacy" title="Privacy and data" />
      <Card className="stack">
        <p>Study Portal collects only what is needed for learning.</p>
        <ul className="landing-checks landing-checks--plain" style={{ display: 'grid', gap: 12 }}>
          <li><span>We collect learner name or nickname, username, class, lesson progress, practice answers, and review schedule.</span></li>
          <li><span>We use this information to sign learners in, show the right lessons, save progress, and help teachers support learners.</span></li>
          <li><span>We do not show adverts and we do not sell learner data.</span></li>
          <li><span>A guardian must agree before a pupil account is approved. You can ask the teacher to correct or remove an account.</span></li>
        </ul>
        <p className="muted">For questions, contact your class teacher or an administrator.</p>
        <Link className="btn btn--secondary" to="/">Back to home</Link>
      </Card>
    </main>
  )
}

export function HelpPage() {
  return (
    <main id="main" className="page stack" style={{ maxWidth: 800 }}>
      <PageHeader eyebrow="Help" title="Need help?" />
      <Card className="stack">
        <h2 className="card__title">Learners</h2>
        <p className="muted">If you forgot your password, ask your teacher for help.</p>
        <p className="muted">If a lesson will not open, check your connection and try again.</p>
        <h2 className="card__title">Guardians and teachers</h2>
        <p className="muted">For account, class, or privacy questions, contact an administrator.</p>
        <Link className="btn btn--secondary" to="/">Back to home</Link>
      </Card>
    </main>
  )
}
