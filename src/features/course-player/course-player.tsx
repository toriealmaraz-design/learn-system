import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookOpen, ChevronLeft, ChevronRight, CheckCircle2, Circle, Video, FileText, HelpCircle, Bell, Award, Star, Loader2, AlertCircle, MessageCircle } from 'lucide-react'
import { useActiveProfile } from '../../lib/profile-context'
import {
  getStructuredCourse,
  saveStructuredCourse,
  loadCourseProgress,
  saveCourseProgress,
  type StructuredCourse,
  type CourseModule,
  type CourseLesson,
} from './storage'
import { sampleCourse, SAMPLE_COURSE_ID } from './sample-course'
import { YOUTUBE_COURSES } from './youtube-courses'
import { QAPanel } from './qa-panel'
import { AnnouncementsPanel } from './announcements-panel'
import './course-player.css'

type Tab = 'syllabus' | 'qa' | 'announcements'

function allLessons(course: StructuredCourse) {
  return course.modules.flatMap((m: CourseModule) => m.lessons)
}

function isYouTube(url?: string) {
  return !!url && (url.includes('youtube.com') || url.includes('youtu.be'))
}
function isVimeo(url?: string) {
  return !!url && url.includes('vimeo.com')
}

export function CoursePlayer() {
  const { courseId = '' } = useParams()
  const { profile } = useActiveProfile()

  const [course, setCourse] = useState<StructuredCourse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [completed, setCompleted] = useState<string[]>([])
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('syllabus')
  const [watched, setWatched] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(null)
    const id = courseId || SAMPLE_COURSE_ID
    let c = getStructuredCourse(id)
    if (!c && id === SAMPLE_COURSE_ID) {
      saveStructuredCourse(sampleCourse)
      c = sampleCourse
    }
    if (!c) {
      const yc = YOUTUBE_COURSES.find((course) => course.id === id)
      if (yc) { saveStructuredCourse(yc); c = yc }
    }
    if (!c) {
      setError('Course not found.')
      setLoading(false)
      return
    }
    setCourse(c)
    const progress = loadCourseProgress(c.id)
    setCompleted(progress.completedLessonIds)
    const first = c.modules[0]?.lessons[0]?.id ?? null
    setCurrentLessonId(first)
    setLoading(false)
  }, [courseId])

  useEffect(() => {
    if (!course) return
    saveCourseProgress(course.id, { completedLessonIds: completed })
  }, [course, completed])

  const lessons = course ? allLessons(course) : []
  const currentIndex = lessons.findIndex((l: CourseLesson) => l.id === currentLessonId)
  const currentLesson = currentIndex >= 0 ? lessons[currentIndex] : null
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null
  const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null

  const markComplete = useCallback(
    (lessonId: string) => {
      setCompleted((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]))
    },
    [],
  )

  useEffect(() => {
    setWatched(false)
    if (course && currentLessonId) {
      try {
        localStorage.setItem(`nexuslearn_course_current_${course.id}`, currentLessonId)
      } catch {
        /* ignore */
      }
    }
  }, [course, currentLessonId])

  if (loading) {
    return (
      <div className="cp-page">
        <div className="cp-loading">
          <Loader2 className="cp-spin" size={28} />
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="cp-page">
        <div className="cp-error">
          <AlertCircle size={20} />
          <p>{error ?? 'Course not found.'}</p>
          <Link to="/courses" className="cp-backlink">
            Back to courses
          </Link>
        </div>
      </div>
    )
  }

  const totalLessons = lessons.length
  const completedCount = completed.length
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0
  const allDone = totalLessons > 0 && completedCount === totalLessons
  const unreadAnnouncements = 0

  const embedSrc = (() => {
    if (!currentLesson?.videoUrl) return null
    const url = currentLesson.videoUrl
    if (isYouTube(url)) {
      const id = url.match(/(?:v=|youtu\.be\/)([^&\n?#]+)/)?.[1]
      return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1` : url
    }
    if (isVimeo(url)) {
      const id = url.match(/vimeo\.com\/(\d+)/)?.[1]
      return id ? `https://player.vimeo.com/video/${id}` : url
    }
    return url
  })()

  function handleEnded() {
    if (!watched && currentLesson) {
      setWatched(true)
      markComplete(currentLesson.id)
    }
  }

  return (
    <div className="cp-page">
      <div className="cp-topbar">
        <button type="button" className="cp-back" onClick={() => window.history.back()} aria-label="Back">
          <ChevronLeft size={18} />
        </button>
        <div className="cp-topbar__title">
          <h1 className="cp-course-title">{loading ? 'Loading...' : course.title}</h1>
        </div>
        {course.modules.length > 0 && (
          <button
            type="button"
            className="cp-bell"
            onClick={() => setActiveTab('announcements')}
            aria-label="Announcements"
          >
            <Bell size={20} />
          </button>
        )}
      </div>

      {totalLessons > 0 && (
        <div className="cp-progress">
          <div className="cp-progress__row">
            <span className="cp-progress__label">Course Progress</span>
            <span className="cp-progress__value">
              {completedCount}/{totalLessons} lessons · {pct}%
            </span>
          </div>
          <div className="cp-progress__bar">
            <div className="cp-progress__fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      <div className="cp-layout">
        <div className="cp-main">
          {loading ? null : (
            <>
              <div className="cp-video">
                {currentLesson ? (
                  embedSrc ? (
                    <div className="cp-video__frame">
                      <iframe
                        src={embedSrc}
                        title={currentLesson.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                      {isYouTube(currentLesson.videoUrl) && (
                        <YouTubeTracker url={currentLesson.videoUrl!} onEnded={handleEnded} />
                      )}
                    </div>
                  ) : currentLesson.videoUrl ? (
                    <video
                      className="cp-video__native"
                      src={currentLesson.videoUrl}
                      controls
                      onEnded={handleEnded}
                    />
                  ) : (
                    <div className="cp-video__empty">
                      <Video size={32} />
                      <p>Video content unavailable</p>
                    </div>
                  )
                ) : (
                  <div className="cp-video__empty">
                    <Video size={32} />
                    <p>Select a lesson to begin</p>
                  </div>
                )}
              </div>

              {currentLesson && (
                <div className="cp-lessonhead">
                  <div>
                    <h2 className="cp-lesson-title">{currentLesson.title}</h2>
                    <div className="cp-lesson-meta">
                      <LessonTypeIcon type={currentLesson.type} />
                      <span className="cp-lesson-type">
                        {currentLesson.type.toLowerCase()} lesson
                      </span>
                      {currentLesson.duration && (
                        <>
                          <span className="cp-dot">·</span>
                          <span>{currentLesson.duration}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {completed.includes(currentLesson.id) && (
                    <span className="cp-completed">
                      <CheckCircle2 size={14} /> Completed
                    </span>
                  )}
                </div>
              )}

              {currentLesson?.type === 'TEXT' && currentLesson.content && (
                <div className="cp-textlesson">
                  <div dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
                </div>
              )}

              {currentLesson?.type === 'QUIZ' && currentLesson.quiz && (
                <QuizBlock
                  questions={currentLesson.quiz.questions}
                  onDone={() => markComplete(currentLesson.id)}
                />
              )}

              {allDone && (
                <div className="cp-rewards">
                  <Link to="/certificates" className="cp-reward cp-reward--cert">
                    <Award size={16} /> View Certificate
                  </Link>
                  <Link to="/courses" className="cp-reward cp-reward--review">
                    <Star size={16} /> Write a Review
                  </Link>
                </div>
              )}

              <div className="cp-nav">
                <button
                  type="button"
                  className="cp-navbtn cp-navbtn--prev"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && setCurrentLessonId(prevLesson.id)}
                >
                  <ChevronLeft size={14} />
                  {prevLesson ? 'Previous' : 'First lesson'}
                </button>
                <button
                  type="button"
                  className="cp-navbtn cp-navbtn--next"
                  disabled={!nextLesson}
                  onClick={() => {
                    if (nextLesson) {
                      setCurrentLessonId(nextLesson.id)
                      if (!completed.includes(nextLesson.id)) markComplete(nextLesson.id)
                    }
                  }}
                >
                  {nextLesson ? 'Next Lesson' : 'Complete!'}
                  <ChevronRight size={14} />
                </button>
              </div>
            </>
          )}
        </div>

        <div className="cp-sidebar">
          <div className="cp-tabs">
            {[
              { key: 'syllabus' as Tab, label: 'Syllabus', icon: BookOpen },
              { key: 'qa' as Tab, label: 'Q&A', icon: MessageCircle },
              { key: 'announcements' as Tab, label: 'Announcements', icon: Bell, badge: unreadAnnouncements },
            ].map(({ key, label, icon: Icon, badge }) => (
              <button
                key={key}
                type="button"
                className={`cp-tab ${activeTab === key ? 'cp-tab--active' : ''}`}
                onClick={() => setActiveTab(key)}
              >
                <Icon size={14} />
                {label}
                {badge && badge > 0 ? <span className="cp-tab__badge">{badge}</span> : null}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="cp-skeleton" />
          ) : (
            <>
              {activeTab === 'syllabus' && (
                <>
                  <div className="cp-syllabushead">
                    <h2 className="cp-syllabus-title">{course.title}</h2>
                    <p className="cp-syllabus-desc">{course.description}</p>
                    <div className="cp-progress cp-progress--sm">
                      <div className="cp-progress__row">
                        <span className="cp-progress__label">Progress</span>
                        <span className="cp-progress__value">
                          {completedCount}/{totalLessons} · {pct}%
                        </span>
                      </div>
                      <div className="cp-progress__bar">
                        <div className="cp-progress__fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <div className="cp-syllabus-meta">
                      <span>{totalLessons} lessons</span>
                      <span>·</span>
                      <span>{course.modules.length} modules</span>
                    </div>
                  </div>
                  <div className="cp-modules">
                    {course.modules.map((mod: CourseModule) => {
                      const modCompleted = mod.lessons.filter((l: CourseLesson) => completed.includes(l.id)).length
                      return (
                        <div key={mod.id} className="cp-module">
                          <div className="cp-module__head">
                            <span className="cp-module__title">{mod.title}</span>
                            <span className="cp-module__count">
                              {modCompleted}/{mod.lessons.length}
                            </span>
                          </div>
                          <div className="cp-module__lessons">
                            {mod.lessons.map((lesson: CourseLesson) => {
                              const isDone = completed.includes(lesson.id)
                              const isCurrent = lesson.id === currentLessonId
                              return (
                                <div
                                  key={lesson.id}
                                  className={`cp-lessonrow ${isCurrent ? 'cp-lessonrow--current' : ''}`}
                                >
                                  <button
                                    type="button"
                                    className="cp-lessonrow__btn"
                                    onClick={() => setCurrentLessonId(lesson.id)}
                                  >
                                    {isDone ? (
                                      <CheckCircle2 size={14} className="cp-icon--done" />
                                    ) : (
                                      <Circle size={14} className="cp-icon--todo" />
                                    )}
                                    <LessonTypeIcon type={lesson.type} />
                                    <span className="cp-lessonrow__title">{lesson.title}</span>
                                    {lesson.duration && (
                                      <span className="cp-lessonrow__dur">{lesson.duration}</span>
                                    )}
                                  </button>
                                  {!isDone && (
                                    <button
                                      type="button"
                                      className="cp-lessonrow__done"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        markComplete(lesson.id)
                                      }}
                                    >
                                      Done
                                    </button>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}

              {activeTab === 'qa' && currentLesson && (
                <div className="cp-qa-wrap">
                  <QAPanel lessonId={currentLesson.id} author={profile?.nickname ?? 'Learner'} />
                </div>
              )}

              {activeTab === 'announcements' && (
                <AnnouncementsPanel
                  courseId={course.id}
                  author={profile?.nickname ?? 'Learner'}
                  canPost={profile?.accountType === 'instructor' || profile?.accountType === 'admin'}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function LessonTypeIcon({ type }: { type: string }) {
  if (type === 'VIDEO') return <Video size={12} className="cp-lessonicon" />
  if (type === 'TEXT') return <FileText size={12} className="cp-lessonicon" />
  if (type === 'QUIZ') return <HelpCircle size={12} className="cp-lessonicon" />
  return <Video size={12} className="cp-lessonicon" />
}

function QuizBlock({
  questions,
  onDone,
}: {
  questions: { id: string; question: string; options: string[]; answer: number }[]
  onDone: () => void
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="cp-quiz">
      <h3 className="cp-quiz__title">Quiz</h3>
      {questions.map((q, qi) => (
        <div key={q.id || qi} className="cp-quiz__q">
          <p className="cp-quiz__qtext">
            {qi + 1}. {q.question}
          </p>
          <div className="cp-quiz__opts">
            {q.options.map((opt, oi) => (
              <button
                key={oi}
                type="button"
                disabled={submitted}
                className={`cp-quiz__opt ${answers[q.id || qi] === oi ? 'cp-quiz__opt--selected' : ''}`}
                onClick={() => setAnswers((a) => ({ ...a, [q.id || qi]: oi }))}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
      {!submitted ? (
        <button type="button" className="cp-quiz__submit" onClick={() => { setSubmitted(true); onDone() }}>
          Submit Quiz
        </button>
      ) : (
        <div className="cp-quiz__done">
          <CheckCircle2 size={14} /> Quiz submitted
        </div>
      )}
    </div>
  )
}

function YouTubeTracker({ url, onEnded }: { url: string; onEnded: () => void }) {
  useEffect(() => {
    const id = url.match(/(?:v=|youtu\.be\/)([^&\n?#]+)/)?.[1]
    if (!id) return
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    document.body.appendChild(tag)
    ;(window as any).onYouTubeIframeAPIReady = () => {
      try {
        new (window as any).YT.Player(document.querySelector('iframe'), {
          events: { onStateChange: (event: any) => {
            if (event.data === (window as any).YT.PlayerState.ENDED) onEnded()
          } },
        })
      } catch {
        /* ignore */
      }
    }
    return () => {
      try { document.body.removeChild(tag) } catch { /* ignore */ }
      delete (window as any).onYouTubeIframeAPIReady
    }
  }, [url, onEnded])
  return null
}