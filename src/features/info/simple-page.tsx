import { Link } from 'react-router-dom'
import { Card } from '../../components/card'

export function PrivacyPage() {
  return (
    <main id="main" className="page stack" style={{ maxWidth: 800 }}>
      <p className="eyebrow">Privacy</p>
      <h1>Privacy and data</h1>
      <Card className="stack">
        <p>Study Portal collects only what is needed for learning.</p>
        <ul className="landing-checks landing-checks--plain" style={{ display: 'grid', gap: 12 }}>
          <li><span>We collect pupil name or nickname, username, class, lesson progress, practice answers, and review schedule.</span></li>
          <li><span>We use this information to sign pupils in, show the right lessons, save progress, and help teachers support learners.</span></li>
          <li><span>We do not show adverts and we do not sell pupil data.</span></li>
          <li><span>A guardian must agree before a pupil account is approved. You can ask the teacher to correct or remove an account.</span></li>
        </ul>
        <p className="muted">For questions, contact your class teacher or school administrator.</p>
        <Link className="btn btn--secondary" to="/">Back to home</Link>
      </Card>
    </main>
  )
}

export function HelpPage() {
  return (
    <main id="main" className="page stack" style={{ maxWidth: 800 }}>
      <p className="eyebrow">Help</p>
      <h1>Need help?</h1>
      <Card className="stack">
        <h2 className="card__title">Pupils</h2>
        <p className="muted">If you forgot your password, ask your teacher for help.</p>
        <p className="muted">If a lesson will not open, check your connection and try again.</p>
        <h2 className="card__title">Guardians and teachers</h2>
        <p className="muted">For account, class, or privacy questions, contact your school administrator.</p>
        <Link className="btn btn--secondary" to="/">Back to home</Link>
      </Card>
    </main>
  )
}
