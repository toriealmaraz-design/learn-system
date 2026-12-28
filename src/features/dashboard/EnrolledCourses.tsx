import { useMemo } from 'react'
import { useActiveProfile } from '../../lib/profile-context'
import { useCatalog, useProgressMap } from '../../lib/storage/hooks'
import { Card } from '../../components/card'
import { ProgressBar } from '../../components/progress-bar'
import { Link } from 'react-router-dom'
import { SUBJECTS } from '../../content/catalog-meta'
import { buildPath, summariseSubjectProgress } from '../../lib/learning/path'

export function EnrolledCourses() {
  const { profile } = useActiveProfile()
  const { publishedEntries: entries } = useCatalog()

  const { profileId } = useActiveProfile()
  const progressMap = useProgressMap(profileId)

  const subjectSummaries = useMemo(
    () =>
      SUBJECTS.map((subject) => {
        const units = buildPath(entries, {
          classId: profile.classId,
          subjectId: subject.id,
          progress: progressMap,
          unlockAll: true,
        })
        return { subject, summary: summariseSubjectProgress(units) }
      }),
    [entries, profile.classId, progressMap],
  )

  return (
    <main id="main" className="page stack">
      <p className="eyebrow">My Courses</p>
      <h1>Enrolled Courses</h1>
      <div className="card-grid">
        {subjectSummaries.map(({ subject, summary }) => (
          <Card key={subject.id} className="stack">
            <h3 className="card__title">{subject.name}</h3>
            <p className="muted">
              {summary.completed} of {summary.total} lessons done
              {summary.mastered > 0 && ' · ' + summary.mastered + ' mastered'}
            </p>
            <ProgressBar
              value={summary.completed}
              max={Math.max(1, summary.total)}
              label={`${subject.name} progress`}
            />
            <Link className="btn btn--secondary btn--sm" to={`/subject/${subject.id}`}>
              Open subject
            </Link>
          </Card>
        ))}
      </div>
    </main>
  )
}