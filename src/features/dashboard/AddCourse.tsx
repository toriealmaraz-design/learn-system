import { Link } from 'react-router-dom'

export function AddCourse() {
  return (
    <main id="main" className="page stack">
      <p className="eyebrow">Add Course</p>
      <h1>Add a New Course</h1>
      <p className="muted">
        Course creation is reserved for instructors. Contact your administrator
        to add new courses to the platform.
      </p>
      <div className="row">
        <Link className="btn btn--primary" to="/dashboard/my-courses">
          View My Courses
        </Link>
        <Link className="btn btn--ghost" to="/">Return to Dashboard</Link>
      </div>
    </main>
  )
}