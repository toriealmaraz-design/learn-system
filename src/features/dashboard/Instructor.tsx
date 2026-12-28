import { Link } from 'react-router-dom'

export function Instructor() {
  return (
    <main id="main" className="page stack">
      <p className="eyebrow">Instructor Dashboard</p>
      <h1>Instructor Tools</h1>
      <p className="muted">
        Manage your class, view reports, and track student progress.
      </p>
      <div className="row">
        <Link className="btn btn--primary" to="/dashboard/my-courses">
          My Courses
        </Link>
        <Link className="btn--ghost" to="/dashboard/add-course">
          Add New Course
        </Link>
        <Link className="btn--ghost" to="/">Return to Dashboard</Link>
      </div>
    </main>
  )
}