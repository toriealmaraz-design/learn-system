import { useActiveProfile } from '../../lib/profile-context'
import { Link } from 'react-router-dom'
// profile used to display class label

export function Cart() {
  const { profile } = useActiveProfile()

  return (
    <main id="main" className="page stack">
      <p className="eyebrow">Cart</p>
      <h1>Your Cart</h1>
      <p className="muted">
        No courses in cart. Browse available subjects to start learning.
      </p>
      {profile ? (
        <p className="muted">Signed in as {profile.nickname}</p>
      ) : null}
      <div className="row">
        <Link className="btn btn--primary" to="/subject/english">
          Start Learning English
        </Link>
        <Link className="btn btn--ghost" to="/subject/maths">
          Learn Mathematics
        </Link>
      </div>
    </main>
  )
}