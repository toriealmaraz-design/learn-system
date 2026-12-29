import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'

const PRESETS = [
  { label: 'Pomodoro', work: 25, rest: 5 },
  { label: 'Short', work: 15, rest: 3 },
  { label: 'Long', work: 50, rest: 10 },
]

export function FocusTimer() {
  const [preset, setPreset] = useState(0)
  const [phase, setPhase] = useState<'work' | 'rest'>('work')
  const [seconds, setSeconds] = useState(PRESETS[0].work * 60)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (!running) return
    intervalRef.current = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          // switch phase
          setPhase((p) => {
            if (p === 'work') {
              setSessions((n) => n + 1)
              return 'rest'
            }
            return 'work'
          })
          return (phase === 'work' ? PRESETS[preset].rest : PRESETS[preset].work) * 60
        }
        return s - 1
      })
    }, 1000)
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current) }
  }, [running, phase, preset])

  function reset() {
    setRunning(false)
    setPhase('work')
    setSeconds(PRESETS[preset].work * 60)
  }

  function selectPreset(i: number) {
    setPreset(i)
    setRunning(false)
    setPhase('work')
    setSeconds(PRESETS[i].work * 60)
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="Focus" title="Focus timer" subtitle="Pomodoro-style blocks. Stay in deep work." actions={<Link className="btn btn--ghost btn--sm" to="/home">Home</Link>} />
      <Card className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div className="row" style={{ gap: 6, justifyContent: 'center' }}>
          {PRESETS.map((p, i) => (
            <button key={p.label} type="button" className={`btn btn--sm ${preset === i ? 'btn--primary' : 'btn--secondary'}`} onClick={() => selectPreset(i)}>{p.label}</button>
          ))}
        </div>
        <p className="eyebrow" style={{ marginTop: 12 }}>{phase === 'work' ? 'Work' : 'Rest'}</p>
        <p style={{ fontSize: 64, fontWeight: 700, fontVariantNumeric: 'tabular-nums', margin: 0 }}>{mm}:{ss}</p>
        <div className="row" style={{ gap: 8, justifyContent: 'center' }}>
          <button type="button" className="btn btn--primary" onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Start'}</button>
          <button type="button" className="btn btn--secondary" onClick={reset}>Reset</button>
        </div>
        <p className="muted">Sessions completed: {sessions}</p>
      </Card>
    </main>
  )
}