import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { CLASS_LABELS } from '../../content/classes'
import './profile-form.css'

type Practice = { completed: number; mastered: number; total: number; updated_at: string } | null
type ProgressRow = { title: string; score: number; submitted_at: string; reviewed_at: string | null; feedback: string }

export function ShareProgressView() {
  const { code } = useParams<{ code: string }>()
  const [data, setData] = useState<{ nickname: string; classId: string; practice: Practice; progress: ProgressRow[] } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const res = await fetch(`/api/progress/share?code=${encodeURIComponent(code ?? '')}`, { credentials: 'same-origin' })
        const json = await res.json().catch(() => ({}))
        if (!res.ok || !json.ok) throw new Error(json.error || 'Could not load this progress.')
        if (active) setData({ nickname: json.nickname, classId: json.classId, practice: json.practice ?? null, progress: json.progress ?? [] })
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Could not load this progress.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [code])

  if (loading) return <main id="main" className="page"><p className="muted">Loading progress…</p></main>
  if (error) return <main id="main" className="page stack"><h1>Progress not available</h1><p className="muted">{error}</p></main>
  if (!data) return null

  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="Shared progress · read only" title={data.nickname} />
      <p className="muted">{CLASS_LABELS[data.classId as keyof typeof CLASS_LABELS] ?? data.classId}</p>
      <Card className="stack">
        <h2 className="card__title">Practice</h2>
        {data.practice ? (
          <p>{data.practice.completed} of {data.practice.total} lessons completed · {data.practice.mastered} mastered. Last synced {new Date(data.practice.updated_at).toLocaleDateString()}.</p>
        ) : (
          <p className="muted">No practice summary synced yet.</p>
        )}
      </Card>
      <Card className="stack">
        <h2 className="card__title">Assessments</h2>
        {data.progress.length === 0 && <p className="muted">No assessment results yet.</p>}
        {data.progress.map((p, i) => (
          <div key={i} className="stack">
            <h3 className="card__title">{p.title}</h3>
            <p>{p.score}% · {p.reviewed_at ? 'Reviewed' : 'Awaiting review'}</p>
            <p className="muted">{new Date(p.submitted_at).toLocaleDateString()}</p>
            {p.reviewed_at && <p>{p.feedback}</p>}
          </div>
        ))}
      </Card>
    </main>
  )
}
