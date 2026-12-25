import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Avatar } from '../../components/avatar'
import { Button } from '../../components/button'
import { Modal } from '../../components/modal'
import { Icon } from '../../components/icon'
import { useToast } from '../../components/toast'
import { CLASS_LABELS } from '../../content/classes'
import { formatDuration, formatShortDate, todayKey } from '../../lib/dates'
import { db, type Profile } from '../../lib/db'
import { totalActiveMs, weakTopics } from '../../lib/learning/parent-stats'
import { computeCurrentStreak } from '../../lib/learning/streak'
import type { CatalogEntry } from '../../lib/learning/path'
import { activeDatesFrom } from '../../lib/storage/activity'
import {
  useActivity,
  useBadgeRecords,
  useLessonProgressList,
  useProfileSettings,
} from '../../lib/storage/hooks'
import { resetProfileProgress } from '../../lib/storage/profiles'
import { saveProfileSettings } from '../../lib/storage/settings'
import { DAILY_GOAL_OPTIONS } from '../../lib/learning/mastery'

export function ChildCard({ profile, entries }: { profile: Profile; entries: CatalogEntry[] }) {
  const toast = useToast()
  const progress = useLessonProgressList(profile.id)
  const activity = useActivity(profile.id)
  const badges = useBadgeRecords(profile.id)
  const settings = useProfileSettings(profile.id)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetting, setResetting] = useState(false)

  const attemptsQuery = useLiveQuery(async () => ({
    attempts: await db.attempts.where('profileId').equals(profile.id).toArray(),
  }), [profile.id])

  const attempts = attemptsQuery?.attempts ?? []
  const lessonsDone = progress.filter((item) => item.completed).length
  const mastered = progress.filter((item) => item.mastered).length
  const timeSpent = totalActiveMs(activity)
  const streak = computeCurrentStreak(activeDatesFrom(activity), todayKey())

  const titleFor = useMemo(() => {
    const map = new Map(entries.map((entry) => [entry.id, entry.title]))
    return (lessonId: string) => map.get(lessonId) ?? lessonId
  }, [entries])

  const weak = weakTopics(attempts, 4)
  const recent = [...attempts].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6)

  async function handleReset() {
    setResetting(true)
    try {
      await resetProfileProgress(profile.id)
      setConfirmReset(false)
      toast.push(`${profile.nickname}'s progress was cleared.`, 'success')
    } finally {
      setResetting(false)
    }
  }

  return (
    <article className="child-card card" aria-labelledby={`child-${profile.id}`}>
      <header className="child-card__head">
        <Avatar nickname={profile.nickname} avatarId={profile.avatarId} size="md" />
        <div>
          <h3 id={`child-${profile.id}`}>{profile.nickname}</h3>
          <p className="subtle">
            {profile.classId} · {CLASS_LABELS[profile.classId]}
          </p>
        </div>
      </header>

      <dl className="child-stats">
        <div>
          <dt>Lessons done</dt>
          <dd>{lessonsDone}</dd>
        </div>
        <div>
          <dt>Mastered</dt>
          <dd>{mastered}</dd>
        </div>
        <div>
          <dt>Time on task</dt>
          <dd>{formatDuration(timeSpent)}</dd>
        </div>
        <div>
          <dt>Streak</dt>
          <dd>{streak} day{streak === 1 ? '' : 's'}</dd>
        </div>
        <div>
          <dt>Badges</dt>
          <dd>{badges.length}</dd>
        </div>
      </dl>

      <section className="child-card__section" aria-label="Weak topics">
        <h4>Needs more practice</h4>
        {weak.length === 0 ? (
          <p className="subtle">No first-try misses recorded yet.</p>
        ) : (
          <ul className="child-list">
            {weak.map((topic) => (
              <li key={topic.lessonId} className="child-list__row">
                <span>{titleFor(topic.lessonId)}</span>
                <span className="pill">
                  {topic.accuracy}% first tries right
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="child-card__section" aria-label="Recent attempts">
        <h4>Recent answers</h4>
        {recent.length === 0 ? (
          <p className="subtle">No answers recorded yet.</p>
        ) : (
          <ul className="child-attempts">
            {recent.map((attempt) => (
              <li key={attempt.id} className="child-attempts__row">
                <span
                  className={`child-attempts__dot${attempt.correct ? ' child-attempts__dot--right' : ''}`}
                  aria-hidden="true"
                >
                  <Icon name={attempt.correct ? 'check' : 'x'} size={12} />
                </span>
                <span className="child-attempts__text">
                  {titleFor(attempt.lessonId)} · {attempt.exerciseId} ·{' '}
                  {attempt.correct
                    ? attempt.firstTry
                      ? 'right first try'
                      : 'right after a retry'
                    : 'missed'}
                </span>
                <span className="subtle">{formatShortDate(attempt.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="child-card__section">
        <p className="child-card__section-title">Subject progress</p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Subject</th><th>Done</th><th>Mastered</th></tr>
            </thead>
            <tbody>
              {(['english','maths','science','computing'] as const).map((sid) => {
                const subjectEntries = entries.filter((e) => e.subjectId === sid && e.status !== 'draft')
                const done = subjectEntries.filter((e) => progress.some((p) => p.lessonId === e.id && p.completed)).length
                const mastered = subjectEntries.filter((e) => progress.some((p) => p.lessonId === e.id && p.mastered)).length
                const label = sid === 'english' ? 'English' : sid === 'maths' ? 'Maths' : sid === 'science' ? 'Science' : 'Computing'
                return (
                  <tr key={sid}>
                    <td>{label}</td>
                    <td>{done}/{subjectEntries.length}</td>
                    <td>{mastered}/{subjectEntries.length}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="child-card__section">
        <p className="child-card__section-title">Recent activity (last 7 days)</p>
        <div className="kpi-grid">
          {Array.from({ length: 7 }).map((_, i) => {
            const d = new Date()
            d.setDate(d.getDate() - (6 - i))
            const key = d.toISOString().slice(0, 10)
            const row = activity.find((a) => a.date === key)
            return (
              <div key={key} className="kpi">
                <span className="kpi__label">{key.slice(5)}</span>
                <strong>{row?.lessonsCompleted ?? 0}</strong>
                <span className="subtle"> lessons</span>
                <div className="subtle">{formatDuration(row?.activeMs ?? 0)}</div>
              </div>
            )
          })}
        </div>
        <p className="subtle" style={{ marginTop: 8 }}>
          Tip: Use “Save profile to cloud” in Settings & backup to sync this child to another device.
        </p>
      </div>

      <section className="child-card__section" aria-label="Settings for this child">
        <h4>Settings for {profile.nickname}</h4>
        <div className="child-settings">
          <label className="child-setting">
            <span>Daily goal</span>
            <select
              className="select"
              value={settings.dailyGoal}
              onChange={(event) =>
                void saveProfileSettings(profile.id, {
                  dailyGoal: Number(event.target.value) as 1 | 2 | 3,
                })
              }
            >
              {DAILY_GOAL_OPTIONS.map((goal) => (
                <option key={goal} value={goal}>
                  {goal} lesson{goal === 1 ? '' : 's'} a day
                </option>
              ))}
            </select>
          </label>

          <label className="child-toggle">
            <input
              type="checkbox"
              checked={settings.unlockAll}
              onChange={(event) =>
                void saveProfileSettings(profile.id, { unlockAll: event.target.checked })
              }
            />
            <span>
              <strong>Unlock every lesson</strong>
              <span className="subtle">
                Lets {profile.nickname} open any lesson in order, even before finishing the one
                before it. Useful when following what school is teaching this week.
              </span>
            </span>
          </label>
        </div>
      </section>

      <div className="child-card__foot">
        <Button
          variant="danger"
          size="sm"
          onClick={() => setConfirmReset(true)}
          icon={<Icon name="trash" size={16} />}
        >
          Reset {profile.nickname}&apos;s progress
        </Button>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title={`Reset ${profile.nickname}'s progress?`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => void handleReset()} disabled={resetting}>
              {resetting ? 'Resetting…' : 'Yes, reset progress'}
            </Button>
          </>
        }
      >
        <p>
          This deletes {profile.nickname}&apos;s lesson progress, review questions, badges, typing
          and coding work on this device. The profile and its settings stay. This cannot be undone.
        </p>
      </Modal>
    </article>
  )
}
