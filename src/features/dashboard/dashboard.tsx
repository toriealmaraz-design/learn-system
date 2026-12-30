import { expansionCall } from '../../lib/expansion/client'
import { getLocalPupilSession } from '../../lib/pupil/session'
import { useEffect, useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Icon } from '../../components/icon'
import { ButtonLink } from '../../components/button'
import { Card, CardLink } from '../../components/card'
import { ProgressBar } from '../../components/progress-bar'
import { SUBJECTS, TECH_TOOLS } from '../../content/catalog-meta'
import { codingLevelsForClass } from '../../content/coding'
import { datalabActivitiesForClass } from '../../content/datalab'
import { CLASS_LABELS } from '../../content/classes'
import { stagesForClass } from '../../content/typing'
import { todayKey } from '../../lib/dates'
import { db } from '../../lib/db'
import { BADGES, badgeById } from '../../lib/learning/badges'
import { buildPath, summariseSubjectProgress, type PathLessonNode } from '../../lib/learning/path'
import { useActiveProfile } from '../../lib/profile-context'
import { FEATURE_FLAGS } from '../../lib/flags'
import {
  useActivity,
  useBadgeRecords,
  useCatalog,
  useCodingProgress,
  useDataLabProgress,
  useProgressMap,
  useReviewCards,
  useTypingProgress,
} from '../../lib/storage/hooks'
import { activeDatesFrom } from '../../lib/storage/activity'
import { computeCurrentStreak } from '../../lib/learning/streak'
import './dashboard.css'

function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function pickContinue(
  summaries: { subject: (typeof SUBJECTS)[number]; summary: ReturnType<typeof summariseSubjectProgress> }[],
): { lesson: PathLessonNode; subjectId: string } | null {
  for (const { subject, summary } of summaries) {
    const lesson = summary.continueLesson
    if (lesson && lesson.state === 'open') return { lesson, subjectId: subject.id }
  }
  return null
}

export function Dashboard() {
  const certificates = FEATURE_FLAGS.certificates
  const offlineLessonPacks = FEATURE_FLAGS.offlineLessonPacks
  const unitTermTests = FEATURE_FLAGS.unitTermTests
  const { profile, profileId, settings } = useActiveProfile()
  const { publishedEntries: entries, ready } = useCatalog()
  const progressMap = useProgressMap(profileId)
  useEffect(() => {
    if (!getLocalPupilSession() || !ready) return
    const rows = Object.values(progressMap).filter(p => p !== undefined)
    void expansionCall('progress', { completed: rows.filter(p => p.completed).map(p => p.lessonId), mastered: rows.filter(p => p.mastered).map(p => p.lessonId) }).catch(() => { /* Offline learning is not blocked by optional progress sync. */ })
  }, [progressMap, ready])
  const activity = useActivity(profileId)
  const reviewCards = useReviewCards(profileId)
  const badgeRecords = useBadgeRecords(profileId)
  const typing = useTypingProgress(profileId)
  const coding = useCodingProgress(profileId)
  const datalab = useDataLabProgress(profileId)
  const assignments =
    useLiveQuery(
      () => db.assignments.where('childProfileId').equals(profileId).toArray(),
      [profileId],
    ) ?? []
  const openAssignments = assignments.filter((item) => !item.completed)

  const today = todayKey()
  const todayActivity = activity.find((day) => day.date === today)
  const lessonsToday = todayActivity?.lessonsCompleted ?? 0
  const xp = useMemo(() => activity.reduce((sum, day) => sum + day.xp, 0), [activity])
  const streak = useMemo(
    () => computeCurrentStreak(activeDatesFrom(activity), today),
    [activity, today],
  )

  const dueCount = reviewCards.filter((card) => card.dueAt <= today).length

  const subjectSummaries = useMemo(
    () =>
      SUBJECTS.map((subject) => {
        const units = buildPath(entries, {
          classId: profile.classId,
          subjectId: subject.id,
          progress: progressMap,
          unlockAll: settings.unlockAll,
        })
        return { subject, summary: summariseSubjectProgress(units) }
      }),
    [entries, profile.classId, progressMap, settings.unlockAll],
  )

  const continueTarget = pickContinue(subjectSummaries)
  const nextUp = subjectSummaries.find((item) => item.summary.total > 0)?.subject.id ?? 'english'
  const continueHref = continueTarget
    ? `/lesson/${continueTarget.lesson.entry.id}`
    : `/subject/${nextUp}`

  const typingStages = stagesForClass(profile.classId).length
  const typingPassed = typing.filter((item) => item.passed).length

  const codingChallenges = codingLevelsForClass(profile.classId).flatMap((level) => level.challenges)
  const codingPassed = coding.filter((item) => item.passed).length

  const dataActivities = datalabActivitiesForClass(profile.classId).length
  const dataDone = datalab.filter((item) => item.done).length

  const techProgress: Record<string, { done: number; total: number }> = {
    typing: { done: typingPassed, total: typingStages },
    coding: { done: codingPassed, total: codingChallenges.length },
    'data-lab': { done: dataDone, total: dataActivities },
  }

  const earnedBadges = badgeRecords
    .map((record) => badgeById(record.badgeId))
    .filter((badge): badge is (typeof BADGES)[number] => Boolean(badge))

  const goalMet = lessonsToday >= settings.dailyGoal
  const [showTour, setShowTour] = useState(() => !localStorage.getItem(`tour:${profileId}`))

  function dismissTour() {
    localStorage.setItem(`tour:${profileId}`, '1')
    setShowTour(false)
  }

  return (
    <div className="page dashboard">
      <div className="row" aria-label="Learning tools">
        {unitTermTests && <ButtonLink to="/tests" variant="secondary">Unit & term tests</ButtonLink>}
        {certificates && <ButtonLink to="/certificates" variant="secondary">Certificates</ButtonLink>}
        {offlineLessonPacks && <ButtonLink to="/offline-packs" variant="secondary">Offline lesson packs</ButtonLink>}
      </div>
      {showTour ? (
        <Card className="stack" role="dialog" aria-labelledby="tour-title">
          <p className="eyebrow">Welcome</p>
          <h2 id="tour-title">A quick start</h2>
          <p className="muted">Choose a subject, read the lesson, then practise. Use <strong>Read aloud</strong> if you want to listen. You can change voice and speed in Settings.</p>
          <div className="row">
            <ButtonLink to="/settings" variant="secondary" onClick={dismissTour}>Test read-aloud</ButtonLink>
            <button className="btn btn--primary" type="button" onClick={dismissTour}>Start learning</button>
            <button className="btn btn--ghost" type="button" onClick={dismissTour}>Skip</button>
          </div>
        </Card>
      ) : null}
      <section className="hero" aria-labelledby="dashboard-greeting">
        <div className="hero__text">
          <p className="eyebrow">
            {profile.classId} · {CLASS_LABELS[profile.classId]}
          </p>
          <h1 id="dashboard-greeting" className="hero__title">
            {greetingFor(new Date().getHours())}, {profile.nickname}
          </h1>
          <p className="hero__lead">
            {goalMet
              ? 'Goal reached for today. Anything else you do now is a bonus.'
              : 'One short lesson at a time. Read, practise, and the review questions will help you remember.'}
          </p>
          <div className="row">
            <ButtonLink to={continueHref} size="lg" icon={<Icon name="play" size={18} />}>
              {continueTarget ? 'Continue learning' : 'Open a subject'}
            </ButtonLink>
            {dueCount > 0 ? (
              <ButtonLink
                to="/review"
                variant="secondary"
                size="lg"
                icon={<Icon name="review" size={18} />}
              >
                Review {dueCount} question{dueCount === 1 ? '' : 's'}
              </ButtonLink>
            ) : null}
          </div>
        </div>

        <Card className="hero__goal">
          <div className="hero__goal-head">
            <span className="eyebrow">Today’s goal</span>
            <span className="pill pill--accent">
              <Icon name="flame" size={16} />
              {streak} day{streak === 1 ? '' : 's'}
            </span>
          </div>
          <p className="hero__goal-count">
            {lessonsToday} of {settings.dailyGoal} lesson{settings.dailyGoal === 1 ? '' : 's'}
          </p>
          <ProgressBar
            value={lessonsToday}
            max={settings.dailyGoal}
            label="Lessons finished today against the daily goal"
            tone={goalMet ? 'success' : 'brand'}
          />
          <p className="subtle">
            {xp} XP so far · {earnedBadges.length} badge{earnedBadges.length === 1 ? '' : 's'}
          </p>
        </Card>
      </section>

      <section className="dashboard__section" aria-labelledby="announce-heading">
        <div className="dashboard__section-head">
          <div>
            <p className="eyebrow">Announcements</p>
            <h2 id="announce-heading">For you</h2>
          </div>
        </div>
        <Card>
          <p className="muted">{dueCount > 0 ? `You have ${dueCount} review question${dueCount === 1 ? '' : 's'} waiting.` : 'No new announcements. When your teacher posts one, you will see it here.'}</p>
        </Card>
      </section>

      {openAssignments.length > 0 ? (
        <section className="dashboard__section" aria-labelledby="assignments-heading">
          <div className="dashboard__section-head">
            <div>
              <p className="eyebrow">From your grown-up</p>
              <h2 id="assignments-heading">Assigned for you</h2>
            </div>
          </div>
          <div className="card-grid">
            {openAssignments.map((item) => {
              const lesson = entries.find((entry) => entry.id === item.lessonId)
              return (
                <Card key={item.id}>
                  <div className="stack">
                    <p className="eyebrow">{item.dueDate ? `Due ${item.dueDate}` : 'Any time'}</p>
                    <h3>{lesson?.title ?? item.lessonId}</h3>
                    {item.note ? <p className="muted">{item.note}</p> : null}
                    <ButtonLink to={`/lesson/${item.lessonId}`} variant="secondary" icon={<Icon name="play" size={16} />}>
                      Open lesson
                    </ButtonLink>
                  </div>
                </Card>
              )
            })}
          </div>
        </section>
      ) : null}

      <section className="dashboard__section" aria-labelledby="subjects-heading">
        <div className="dashboard__section-head">
          <div>
            <p className="eyebrow">Learning</p>
            <h2 id="subjects-heading">Subjects</h2>
          </div>
        </div>

        {!ready ? (
          <p className="muted" role="status">
            Loading lessons…
          </p>
        ) : (
          <div className="card-grid">
            {subjectSummaries.map(({ subject, summary }) => {
              const isContinue = continueTarget?.subjectId === subject.id
              const isEmpty = summary.total === 0
              return (
                <CardLink
                  key={subject.id}
                  to={`/subject/${subject.id}`}
                  className={`subject-card subject-card--${subject.accent}`}
                  aria-label={`${subject.name}${isEmpty ? ', lessons coming soon' : `, ${summary.completed} of ${summary.total} lessons done`}`}
                >
                  <span className="subject-card__icon" aria-hidden="true">
                    <Icon name={subject.icon} size={24} />
                  </span>
                  <span className="subject-card__name">{subject.name}</span>
                  {isEmpty ? (
                    <span className="subject-card__meta">Lessons coming soon</span>
                  ) : (
                    <>
                      <span className="subject-card__meta">
                        {summary.completed} of {summary.total} lessons done
                        {summary.mastered > 0 ? ` · ${summary.mastered} mastered` : ''}
                      </span>
                      <ProgressBar
                        value={summary.completed}
                        max={summary.total}
                        label={`${subject.name} progress`}
                        tone={subject.accent === 'success' ? 'success' : subject.accent === 'accent' ? 'accent' : 'brand'}
                        size="sm"
                      />
                    </>
                  )}
                  {isContinue ? <span className="subject-card__tag">Continue here</span> : null}
                </CardLink>
              )
            })}
          </div>
        )}
      </section>

      <section className="dashboard__section" aria-labelledby="tech-heading">
        <div className="dashboard__section-head">
          <div>
            <p className="eyebrow">Technology</p>
            <h2 id="tech-heading">Tech track</h2>
          </div>
        </div>
        <div className="card-grid">
          {TECH_TOOLS.map((tool) => {
            const progress = techProgress[tool.id] ?? { done: 0, total: 0 }
            return (
              <CardLink
                key={tool.id}
                to={tool.path}
                className="subject-card subject-card--accent"
                aria-label={`${tool.name}, ${progress.done} of ${progress.total} complete`}
              >
                <span className="subject-card__icon" aria-hidden="true">
                  <Icon name={tool.icon} size={24} />
                </span>
                <span className="subject-card__name">{tool.name}</span>
                <span className="subject-card__meta">{tool.levels[profile.classId]}</span>
                <ProgressBar
                  value={progress.done}
                  max={Math.max(1, progress.total)}
                  label={`${tool.name} progress`}
                  tone="accent"
                  size="sm"
                />
                <span className="subject-card__meta">
                  {progress.done === 0
                    ? 'Not started yet'
                    : `${progress.done} of ${progress.total} complete`}
                </span>
              </CardLink>
            )
          })}
        </div>
      </section>

      <section className="dashboard__section" aria-labelledby="badges-heading">
        <div className="dashboard__section-head">
          <div>
            <p className="eyebrow">Effort and mastery</p>
            <h2 id="badges-heading">Your badges</h2>
          </div>
        </div>
        {earnedBadges.length === 0 ? (
          <Card>
            <p className="muted">
              No badges yet. Finish a lesson or a typing stage to earn your first one.
            </p>
          </Card>
        ) : (
          <ul className="badge-list">
            {earnedBadges.map((badge) => (
              <li key={badge.id} className="badge-tile">
                <span className={`badge-tile__icon badge-tile__icon--${badge.kind}`} aria-hidden="true">
                  <Icon name={badge.icon} size={22} />
                </span>
                <span>
                  <span className="badge-tile__name">{badge.name}</span>
                  <span className="badge-tile__text">{badge.description}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
