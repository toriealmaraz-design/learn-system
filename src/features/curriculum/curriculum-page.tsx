import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { THREE_MONTH_PLAN } from '../../content/curriculum-plan'
import { CLASS_IDS, CLASS_LABELS } from '../../content/classes'
import feed from '../../content/discovery/feed.json'
import './curriculum-page.css'

type Feed = {
  generatedAt: string
  note: string
  analysis?: { sourcesChecked: number; sourcesReachable: number; highlightsExtracted: number; recommendation: string }
  sources: { id: string; name: string; url: string; ok: boolean; status: number; highlights: string[]; error?: string; fetchedAt: string }[]
  suggestedActions: string[]
}

const discovery = feed as Feed

export function CurriculumPage() {
  return (
    <div className="page curriculum-page">
      <header className="curriculum-page__head">
        <p className="eyebrow">LMS curriculum</p>
        <h1>3-month learning plan</h1>
        <p className="muted">
          Structured Term 1 plan across Ghana Basic Education classes. Lessons are delivered in-app; the
          daily discovery feed below collects public curriculum references for parent/admin review.
        </p>
      </header>

      <section className="curriculum-page__section">
        <h2>Classes covered</h2>
        <div className="curriculum-page__classes">
          {CLASS_IDS.map((id) => (
            <span key={id} className="pill">{CLASS_LABELS[id]}</span>
          ))}
        </div>
      </section>

      <section className="curriculum-page__section">
        <h2>{THREE_MONTH_PLAN.term}</h2>
        <div className="curriculum-page__weeks">
          {THREE_MONTH_PLAN.weeks.map((week) => (
            <Card key={week.week} className="curriculum-week">
              <p className="eyebrow">Week {week.week}</p>
              <h3>{week.focus}</h3>
              <ul>
                {week.activities.map((activity) => <li key={activity}>{activity}</li>)}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section className="curriculum-page__section">
        <div className="curriculum-page__section-head">
          <div>
            <h2>Daily curriculum discovery feed</h2>
            <p className="muted">{discovery.note}</p>
          </div>
          <span className="pill pill--brand"><Icon name="refresh" size={14} /> Updated {new Date(discovery.generatedAt).toLocaleString()}</span>
        </div>
        {discovery.analysis ? (
          <Card className="feed-card">
            <h3>Automated analysis</h3>
            <p className="muted">
              Sources reachable: {discovery.analysis.sourcesReachable}/{discovery.analysis.sourcesChecked} · Highlights extracted: {discovery.analysis.highlightsExtracted}
            </p>
            <p>{discovery.analysis.recommendation}</p>
          </Card>
        ) : null}
        <div className="curriculum-page__feed">
          {discovery.sources.map((source) => (
            <Card key={source.id} className="feed-card">
              <div className="feed-card__head">
                <h3>{source.name}</h3>
                <span className={`pill ${source.ok ? 'pill--accent' : ''}`}>{source.ok ? `Fetched (${source.status})` : 'Unavailable'}</span>
              </div>
              <p className="subtle feed-card__url">{source.url}</p>
              {source.highlights.length > 0 ? (
                <ul className="feed-card__highlights">
                  {source.highlights.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              ) : (
                <p className="muted">{source.error ? `Could not fetch in this run: ${source.error}` : 'No highlights extracted in this run.'}</p>
              )}
            </Card>
          ))}
        </div>
        <Card className="feed-card">
          <h3>Suggested next actions</h3>
          <ul className="feed-card__highlights">
            {discovery.suggestedActions.map((action) => <li key={action}>{action}</li>)}
          </ul>
        </Card>
      </section>
    </div>
  )
}
