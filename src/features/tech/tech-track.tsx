import { Link } from 'react-router-dom'
import { CardLink } from '../../components/card'
import { Icon } from '../../components/icon'
import { ProgressBar } from '../../components/progress-bar'
import { TECH_TOOLS } from '../../content/catalog-meta'
import { codingLevelsForClass } from '../../content/coding'
import { datalabActivitiesForClass } from '../../content/datalab'
import { CLASS_LABELS } from '../../content/classes'
import { stagesForClass } from '../../content/typing'
import { useActiveProfile } from '../../lib/profile-context'
import {
  useCodingProgress,
  useDataLabProgress,
  useTypingProgress,
} from '../../lib/storage/hooks'
import './tech-track.css'

export function TechTrack() {
  const { profile, profileId } = useActiveProfile()
  const typing = useTypingProgress(profileId)
  const coding = useCodingProgress(profileId)
  const datalab = useDataLabProgress(profileId)

  const totals: Record<string, { done: number; total: number }> = {
    typing: {
      done: typing.filter((item) => item.passed).length,
      total: stagesForClass(profile.classId).length,
    },
    coding: {
      done: coding.filter((item) => item.passed).length,
      total: codingLevelsForClass(profile.classId).flatMap((level) => level.challenges).length,
    },
    'data-lab': {
      done: datalab.filter((item) => item.done).length,
      total: datalabActivitiesForClass(profile.classId).length,
    },
  }

  return (
    <div className="page tech">
      <nav aria-label="Breadcrumb">
        <Link to="/home" className="back-link">
          <Icon name="arrowLeft" size={18} />
          Home
        </Link>
      </nav>

      <header className="tech__head">
        <p className="eyebrow">
          Technology · {profile.classId} ({CLASS_LABELS[profile.classId]})
        </p>
        <h1>Tech track</h1>
        <p className="muted">
          Three short practice spaces. Each one is unlocked at the level that fits your class.
        </p>
      </header>

      <div className="tech__grid">
        {TECH_TOOLS.map((tool) => {
          const progress = totals[tool.id] ?? { done: 0, total: 0 }
          return (
            <CardLink key={tool.id} to={tool.path} className="tech-card">
              <span className="tech-card__icon" aria-hidden="true">
                <Icon name={tool.icon} size={26} />
              </span>
              <span className="tech-card__name">{tool.name}</span>
              <span className="tech-card__text">{tool.levels[profile.classId]}</span>
              <ProgressBar
                value={progress.done}
                max={Math.max(1, progress.total)}
                label={`${tool.name} progress`}
                tone="accent"
                size="sm"
              />
              <span className="tech-card__meta">
                {progress.done === 0
                  ? 'Not started yet'
                  : `${progress.done} of ${progress.total} complete`}
              </span>
            </CardLink>
          )
        })}
      </div>
    </div>
  )
}
