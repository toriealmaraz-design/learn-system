import { useState } from 'react'
import { Button, ButtonLink } from '../../components/button'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { useCatalog } from '../../lib/storage/hooks'
import { useProfile } from '../../lib/profile-context'
import { checkPack, createPack, installPack, PACK_BUDGET } from '../../lib/expansion/packs'
import { downloadFile } from '../../lib/expansion/client'
import './expansion.css'
export function OfflinePacksPage() {
  const { profile } = useProfile()
  const { publishedEntries, loadLessonById } = useCatalog()
  const [chosen, setChosen] = useState<string[]>([])
  const [pack, setPack] = useState<string | null>(null)
  const [incoming, setIncoming] = useState<string | null>(null)
  const [replace, setReplace] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const entries = publishedEntries.filter(e => e.classId === profile?.classId)
  async function prepare() {
    setBusy(true); setPack(null)
    try {
      const lessons = await Promise.all(chosen.map(id => loadLessonById(id)))
      if (lessons.some(l => !l)) throw new Error('A selected lesson could not load. Reconnect and try again.')
      const text = await createPack(lessons.filter(l => l !== null)); setPack(text)
      setMessage(`Ready: ${(new TextEncoder().encode(text).byteLength / 1024).toFixed(1)} KB of ${PACK_BUDGET / 1024} KB budget. Download, then import on the other device.`)
    } catch (e) { setMessage((e as Error).message) } finally { setBusy(false) }
  }
  async function pick(file?: File) {
    setIncoming(null); setReplace(false)
    if (!file) return
    try {
      if (file.size > PACK_BUDGET) throw new Error('Pack exceeds 2 MB.')
      const text = await file.text(); const checked = await checkPack(text)
      setIncoming(text); setMessage(`Integrity checked: ${checked.lessons.length} text lessons. Confirm installation below.`)
    } catch (e) { setMessage((e as Error).message) }
  }
  async function install() {
    if (!incoming) return
    setBusy(true)
    try { const count = await installPack(incoming, replace); setIncoming(null); setMessage(`${count} lessons installed on this device. Open them from your subject path.`) }
    catch (e) { setMessage((e as Error).message) } finally { setBusy(false) }
  }
  return <div className="page expansion stack"><PageHeader eyebrow="Text lessons · 2 MB maximum" title="Offline lesson packs" subtitle="Choose checked lessons, prepare a small pack, and transfer it yourself. Packs contain no learner data. The app must already be installed or loaded on the receiving device; these files do not install the app." /><ButtonLink to="/home" variant="secondary">Back to learning</ButtonLink>
    {message && <p role="status">{message}</p>}
    <div className="expansion__grid"><Card className="stack"><h2>Prepare a pack</h2><p>Images and recorded audio are excluded by rejecting media-bearing lessons, so no missing-media promises are made.</p>
      <div style={{ maxHeight: 360, overflow: 'auto' }}>{entries.map(e => <label key={e.id}><input type="checkbox" checked={chosen.includes(e.id)} onChange={event => { setPack(null); setChosen(event.target.checked ? [...chosen, e.id] : chosen.filter(id => id !== e.id)) }} /> {e.title} · {e.subjectId}</label>)}</div>
      <Button disabled={busy || !chosen.length} onClick={() => void prepare()}>Prepare {chosen.length} lessons</Button>
      {pack && <Button onClick={() => downloadFile(new Blob([pack], { type: 'application/json' }), `study-${profile?.classId}-lessons.json`)}>Download prepared pack</Button>}
    </Card><Card className="stack"><h2>Install a pack</h2><p>Import only files supplied by a trusted teacher or guardian. SHA-256 detects damaged files, not the identity of the author.</p><label>Lesson pack file<input type="file" accept=".json,application/json" onChange={e => void pick(e.target.files?.[0])} /></label>
      {incoming && <><label><input type="checkbox" checked={replace} onChange={e => setReplace(e.target.checked)} /> Allow replacement of existing local lessons</label><Button disabled={busy} onClick={() => void install()}>Install checked pack</Button></>}
    </Card></div>
  </div>
}
