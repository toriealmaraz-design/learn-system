import { useCallback, useState } from 'react'
import { Card } from '../../components/card'
import { useToast } from '../../components/toast'
import { fetchHealth, type HealthReport } from '../../lib/admin/ops'

export function HealthPanel() {
  const toast = useToast()
  const [report, setReport] = useState<HealthReport | null>(null)
  const [busy, setBusy] = useState(false)

  const run = useCallback(async () => {
    setBusy(true)
    const res = await fetchHealth()
    setBusy(false)
    if (!res.ok) {
      toast.push(res.error, 'error')
      setReport(null)
      return
    }
    setReport(res.report)
    toast.push(res.report.ok ? 'All checks passed.' : 'Some checks need attention.', res.report.ok ? 'success' : 'info')
  }, [toast])

  return (
    <div className="stack admin-health">
      <Card className="stack">
        <h2>Setup health check</h2>
        <p className="muted">
          Verify Neon connectivity, schema tables, admin session, environment and live counts.
          Run this after deploying or applying migrations.
        </p>
        <button type="button" className="btn btn--primary" disabled={busy} onClick={() => void run()}>
          {busy ? 'Checking…' : 'Run health check'}
        </button>
      </Card>

      {report && (
        <Card className="stack">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ margin: 0 }}>{report.ok ? 'Healthy' : 'Needs attention'}</h3>
            <span className="muted">{report.durationMs} ms · {new Date(report.checkedAt).toLocaleString()}</span>
          </div>
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {report.checks.map((c) => (
              <li key={c.id} className={`admin-health__item ${c.ok ? 'admin-health__item--ok' : 'admin-health__item--bad'}`}>
                <strong>{c.ok ? '✓' : '✗'} {c.label}</strong>
                <p className="muted" style={{ margin: '0.25rem 0 0' }}>{c.detail}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
