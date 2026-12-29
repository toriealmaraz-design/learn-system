import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { Button } from '../../components/button'
import { Icon } from '../../components/icon'

interface Goal { id: string; text: string; done: boolean }
interface Room { id: string; code: string; name: string; members: string[]; goals: Goal[]; notes: string[] }

const STORAGE_KEY = 'study-rooms'

function loadRooms(): Room[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveRooms(rooms: Room[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms))
}

function newCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

export function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>(() => loadRooms())
  const [activeId, setActiveId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [memberName, setMemberName] = useState('')
  const [goalText, setGoalText] = useState('')
  const [noteText, setNoteText] = useState('')


  function persist(next: Room[]) { setRooms(next); saveRooms(next) }

  function createRoom() {
    if (!name.trim()) return
    const room: Room = { id: crypto.randomUUID(), code: newCode(), name: name.trim(), members: memberName.trim() ? [memberName.trim()] : [], goals: [], notes: [] }
    persist([room, ...rooms])
    setName('')
    setMemberName('')
  }

  function joinRoom() {
    if (!code.trim()) return
    const c = code.trim().toUpperCase()
    const existing = rooms.find((r) => r.code === c)
    if (existing) {
      if (memberName.trim() && !existing.members.includes(memberName.trim())) {
        const next = rooms.map((r) => r.code === c ? { ...r, members: [...r.members, memberName.trim()] } : r)
        persist(next)
      }
      setActiveId(existing.id)
    } else {
      const room: Room = { id: crypto.randomUUID(), code: c, name: `Room ${c}`, members: memberName.trim() ? [memberName.trim()] : [], goals: [], notes: [] }
      persist([room, ...rooms])
      setActiveId(room.id)
    }
    setCode('')
    setMemberName('')
  }

  function active(): Room | undefined { return rooms.find((r) => r.id === activeId) }

  function updateActive(patch: Partial<Room>) {
    if (!activeId) return
    const next = rooms.map((r) => r.id === activeId ? { ...r, ...patch } : r)
    persist(next)
  }

  function addGoal() {
    if (!goalText.trim() || !activeId) return
    const r = active()
    if (!r) return
    updateActive({ goals: [...r.goals, { id: crypto.randomUUID(), text: goalText.trim(), done: false }] })
    setGoalText('')
  }

  function toggleGoal(id: string) {
    const r = active()
    if (!r) return
    updateActive({ goals: r.goals.map((g) => g.id === id ? { ...g, done: !g.done } : g) })
  }

  function addNote() {
    if (!noteText.trim() || !activeId) return
    const r = active()
    if (!r) return
    updateActive({ notes: [...r.notes, noteText.trim()] })
    setNoteText('')
  }

  const r = active()

  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="Study rooms" title="Study with mates" subtitle="Local rooms shared by code. Notes and goals stay on this device." actions={<Link className="btn btn--ghost btn--sm" to="/home">Home</Link>} />
      {!activeId ? (
        <>
          <Card className="stack">
            <h2 className="card__title">Create a room</h2>
            <label className="field"><span>Room name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Exam prep" /></label>
            <label className="field"><span>Your name</span><input className="input" value={memberName} onChange={(e) => setMemberName(e.target.value)} placeholder="Ada" /></label>
            <Button onClick={createRoom} disabled={!name.trim()} icon={<Icon name="plus" size={16} />}>Create</Button>
          </Card>
          <Card className="stack">
            <h2 className="card__title">Join a room</h2>
            <label className="field"><span>Room code</span><input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ABC123" /></label>
            <label className="field"><span>Your name</span><input className="input" value={memberName} onChange={(e) => setMemberName(e.target.value)} placeholder="Ada" /></label>
            <Button onClick={joinRoom} disabled={!code.trim()} variant="secondary">Join</Button>
          </Card>
          {rooms.length > 0 ? (
            <Card className="stack">
              <h2 className="card__title">Your rooms</h2>
              <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 6 }}>
                {rooms.map((rm) => (
                  <li key={rm.id} className="row" style={{ justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 10, background: 'var(--surface-2, #f3f4f6)' }}>
                    <div>
                      <strong>{rm.name}</strong>
                      <p className="muted" style={{ margin: 0, fontSize: 12 }}>Code: {rm.code} · {rm.members.length} members</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setActiveId(rm.id)}>Open</Button>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </>
      ) : r ? (
        <Card className="stack">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 className="card__title" style={{ margin: 0 }}>{r.name}</h2>
              <p className="muted" style={{ margin: 0, fontSize: 12 }}>Code: {r.code}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setActiveId(null)}>Back</Button>
          </div>
          <div>
            <p className="eyebrow">Members</p>
            <p className="muted" style={{ margin: 0 }}>{r.members.length ? r.members.join(', ') : 'No members yet'}</p>
          </div>
          <div className="stack" style={{ gap: 6 }}>
            <p className="eyebrow">Shared goals</p>
            <div className="row" style={{ gap: 8 }}>
              <input className="input" value={goalText} onChange={(e) => setGoalText(e.target.value)} placeholder="Add a goal" />
              <Button size="sm" onClick={addGoal} disabled={!goalText.trim()}>Add</Button>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {r.goals.map((g) => (
                <li key={g.id} className="row" style={{ gap: 8, alignItems: 'center' }}>
                  <input type="checkbox" checked={g.done} onChange={() => toggleGoal(g.id)} />
                  <span style={{ textDecoration: g.done ? 'line-through' : 'none' }}>{g.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="stack" style={{ gap: 6 }}>
            <p className="eyebrow">Notes</p>
            <div className="row" style={{ gap: 8 }}>
              <input className="input" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add a note" />
              <Button size="sm" onClick={addNote} disabled={!noteText.trim()}>Add</Button>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {r.notes.map((n, i) => <li key={i} className="muted" style={{ fontSize: 13 }}>• {n}</li>)}
            </ul>
          </div>
        </Card>
      ) : null}
    </main>
  )
}