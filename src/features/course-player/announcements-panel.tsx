import { useEffect, useState } from 'react'
import { loadCourseAnnouncements, saveCourseAnnouncements, type CourseAnnouncement } from './storage'

interface AnnouncementsPanelProps {
  courseId: string
  author: string
  canPost: boolean
}

export function AnnouncementsPanel({ courseId, author, canPost }: AnnouncementsPanelProps) {
  const [items, setItems] = useState<CourseAnnouncement[]>([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [priority, setPriority] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setItems(loadCourseAnnouncements(courseId))
  }, [courseId])

  function post() {
    if (!title.trim() || !body.trim()) return
    setSubmitting(true)
    const next: CourseAnnouncement = {
      id: `a-${Date.now()}`,
      courseId,
      title: title.trim(),
      body: body.trim(),
      priority,
      author,
      createdAt: new Date().toISOString(),
    }
    const updated = [next, ...items]
    setItems(updated)
    saveCourseAnnouncements(courseId, updated)
    setTitle('')
    setBody('')
    setPriority(0)
    setSubmitting(false)
  }

  return (
    <div className="cp-ann">
      {canPost && (
        <div className="cp-ann__compose">
          <input
            className="cp-ann__input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Announcement title..."
          />
          <textarea
            className="cp-ann__textarea"
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Announcement body..."
          />
          <label className="cp-ann__priority">
            <span>Priority</span>
            <input
              type="number"
              min={0}
              max={10}
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
            />
          </label>
          <button
            type="button"
            className="cp-ann__btn"
            onClick={post}
            disabled={!title.trim() || !body.trim() || submitting}
          >
            {submitting ? 'Posting...' : 'Post to learners'}
          </button>
        </div>
      )}
      {items.length === 0 ? (
        <p className="cp-ann__empty">No announcements yet.</p>
      ) : (
        <div className="cp-ann__list">
          {items.map((a) => (
            <div
              key={a.id}
              className={`cp-ann__item ${a.priority >= 5 ? 'cp-ann__item--high' : ''}`}
            >
              <div className="cp-ann__icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </div>
              <div className="cp-ann__body">
                <h4 className="cp-ann__title">{a.title}</h4>
                <p className="cp-ann__text">{a.body}</p>
                <p className="cp-ann__meta">
                  By {a.author} · {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}