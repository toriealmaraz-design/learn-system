import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../../components/icon'
import { useToast } from '../../../components/toast'
import { datalabActivitiesForClass, type DataLabActivity } from '../../../content/datalab'
import { CLASS_LABELS } from '../../../content/classes'
import { useActiveProfile } from '../../../lib/profile-context'
import { useDataLabProgress } from '../../../lib/storage/hooks'
import { markDataLabDone } from '../../../lib/storage/tech'
import {
  AverageActivityView,
  BarBuildActivityView,
  BarReadActivityView,
  PieReadActivityView,
  SortActivityView,
  TallyActivityView,
} from './activities'
import { SurveyBuilder } from './survey'
import './data-lab.css'

export function DataLab() {
  const { profile, profileId } = useActiveProfile()
  const toast = useToast()
  const activities = useMemo(() => datalabActivitiesForClass(profile.classId), [profile.classId])
  const progress = useDataLabProgress(profileId)
  const [choice, setChoice] = useState<string | null>(null)

  const active: DataLabActivity =
    activities.find((activity) => activity.id === choice) ?? activities[0]
  const doneIds = new Set(progress.filter((item) => item.done).map((item) => item.activityId))
  const activeIndex = activities.findIndex((activity) => activity.id === active.id)
  const nextActivity = activities[activeIndex + 1]

  async function handleDone() {
    if (doneIds.has(active.id)) return
    const result = await markDataLabDone(profileId, active.id)
    if (result.newBadges.length > 0) {
      toast.push('New badge earned. Check it on your home page.', 'success')
    }
  }

  return (
    <div className="page datalab">
      <nav aria-label="Breadcrumb">
        <Link to="/tech" className="back-link">
          <Icon name="arrowLeft" size={18} />
          Tech track
        </Link>
      </nav>

      <header className="datalab__head">
        <p className="eyebrow">
          Technology · Data lab · {profile.classId} ({CLASS_LABELS[profile.classId]})
        </p>
        <h1>Data lab</h1>
        <p className="muted">
          Sort, count and make charts. Every data set here is invented for practice — the label
          “practice data” tells you it is not real information about anyone.
        </p>
      </header>

      <ol className="datalab__list" aria-label="Data lab activities">
        {activities.map((activity, index) => {
          const isDone = doneIds.has(activity.id)
          const isActive = activity.id === active.id
          return (
            <li key={activity.id}>
              <button
                type="button"
                className={`datalab-chip${isActive ? ' datalab-chip--active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => setChoice(activity.id)}
              >
                <span className="datalab-chip__mark" aria-hidden="true">
                  {isDone ? <Icon name="check" size={14} /> : index + 1}
                </span>
                <span>{activity.title}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <section className="datalab__activity" aria-labelledby="activity-title">
        <div className="datalab__activity-head">
          <div>
            <span className="pill pill--accent">Practice data</span>
            <h2 id="activity-title">{active.title}</h2>
            <p className="muted">{active.context}</p>
          </div>
          {doneIds.has(active.id) ? (
            <span className="pill pill--brand">
              <Icon name="check" size={16} />
              Done
            </span>
          ) : null}
        </div>

        {active.kind === 'sort' ? (
          <SortActivityView key={active.id} activity={active} onDone={() => void handleDone()} />
        ) : null}
        {active.kind === 'tally' ? (
          <TallyActivityView key={active.id} activity={active} onDone={() => void handleDone()} />
        ) : null}
        {active.kind === 'bar-build' ? (
          <BarBuildActivityView key={active.id} activity={active} onDone={() => void handleDone()} />
        ) : null}
        {active.kind === 'bar-read' ? (
          <BarReadActivityView key={active.id} activity={active} onDone={() => void handleDone()} />
        ) : null}
        {active.kind === 'pie-read' ? (
          <PieReadActivityView key={active.id} activity={active} onDone={() => void handleDone()} />
        ) : null}
        {active.kind === 'average' ? (
          <AverageActivityView key={active.id} activity={active} onDone={() => void handleDone()} />
        ) : null}

        {doneIds.has(active.id) && nextActivity ? (
          <div className="datalab__next">
            <button
              type="button"
              className="btn btn--secondary btn--md"
              onClick={() => setChoice(nextActivity.id)}
            >
              Next activity: {nextActivity.title}
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        ) : null}
      </section>

      <SurveyBuilder profileId={profileId} />
    </div>
  )
}
