import { Link } from 'react-router-dom'

export function EditCourse() {
  return (
    <main id="main" className="page stack">
      <p className="eyebrow">Edit Course</p>
      <h1>Edit Course</h1>
      <p className="muted">
        Course editing is under development. Select a course to manage its content.
      </p>
      <Link className="btn btn--secondary" to="/dashboard/my-courses">
        Back to My Courses
      </Link>
    </main>
  )
}