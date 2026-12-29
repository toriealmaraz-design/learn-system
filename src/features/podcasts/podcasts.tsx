import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/card'
import { PageHeader } from '../../components/page-header'
import { Button } from '../../components/button'
import { useActiveProfile } from '../../lib/profile-context'
import { listCourses, type CourseRecord } from '../../lib/storage/courses'

type SynthVoice = SpeechSynthesisVoice

export function PodcastsPage() {
  const { profileId } = useActiveProfile()
  const [courses, setCourses] = useState<CourseRecord[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [voices, setVoices] = useState<SynthVoice[]>([])
  const [voiceURI, setVoiceURI] = useState<string>('')
  const [rate, setRate] = useState(1)
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    let active = true
    void listCourses(profileId).then((rows) => { if (active) setCourses(rows) })
    return () => { active = false }
  }, [profileId])

  useEffect(() => {
    function loadVoices() {
      const v = window.speechSynthesis?.getVoices() ?? []
      setVoices(v)
      if (!voiceURI && v.length) setVoiceURI(v[0].voiceURI)
    }
    loadVoices()
    window.speechSynthesis?.addEventListener('voiceschanged', loadVoices)
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', loadVoices)
  }, [voiceURI])

  const selected = courses.find((c) => c.id === selectedId)

  function stop() {
    window.speechSynthesis?.cancel()
    setSpeaking(false)
    setPaused(false)
    utteranceRef.current = null
  }

  function play() {
    if (!selected) return
    if (paused) {
      window.speechSynthesis?.resume()
      setPaused(false)
      setSpeaking(true)
      return
    }
    stop()
    const u = new SpeechSynthesisUtterance(selected.text)
    const v = voices.find((x) => x.voiceURI === voiceURI)
    if (v) u.voice = v
    u.rate = rate
    u.onend = () => { setSpeaking(false); setPaused(false) }
    u.onerror = () => { setSpeaking(false); setPaused(false) }
    utteranceRef.current = u
    window.speechSynthesis?.speak(u)
    setSpeaking(true)
  }

  function pause() {
    window.speechSynthesis?.pause()
    setPaused(true)
    setSpeaking(false)
  }

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  return (
    <main id="main" className="page stack">
      <PageHeader eyebrow="Podcasts" title="Course podcasts" subtitle="Listen to your course notes read aloud. Works offline in your browser." actions={<Link className="btn btn--ghost btn--sm" to="/home">Home</Link>} />
      {!supported ? <Card><p className="muted">Text-to-speech is not supported in this browser.</p></Card> : null}
      <Card className="stack">
        <label className="field">
          <span>Course</span>
          <select className="select" value={selectedId} onChange={(e) => { stop(); setSelectedId(e.target.value) }}>
            <option value="">Choose a course</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
        {selected ? (
          <>
            <p className="muted" style={{ margin: 0 }}>{selected.wordCount} words</p>
            <label className="field">
              <span>Voice</span>
              <select className="select" value={voiceURI} onChange={(e) => setVoiceURI(e.target.value)}>
                {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
              </select>
            </label>
            <label className="field">
              <span>Speed</span>
              <select className="select" value={String(rate)} onChange={(e) => setRate(Number(e.target.value))}>
                <option value="0.8">Slow</option>
                <option value="1">Normal</option>
                <option value="1.2">Fast</option>
              </select>
            </label>
            <div className="row" style={{ gap: 8 }}>
              <Button onClick={play} disabled={!selected || speaking && !paused}>{paused ? 'Resume' : 'Play'}</Button>
              <Button variant="secondary" onClick={pause} disabled={!speaking}>Pause</Button>
              <Button variant="ghost" onClick={stop} disabled={!speaking && !paused}>Stop</Button>
            </div>
          </>
        ) : <p className="muted">Select a course to listen.</p>}
      </Card>
      {courses.length === 0 ? <Card><p className="muted">No courses yet. Add one in My Courses.</p><Link className="btn btn--secondary btn--sm" to="/courses">My Courses</Link></Card> : null}
    </main>
  )
}