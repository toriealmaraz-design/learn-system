import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Icon, type IconName } from './icon'
import { Avatar } from './avatar'
import { Button } from './button'
import { useProfile } from '../lib/profile-context'
import {
  useActivity,
  useLessonProgressList,
  useReviewCards,
} from '../lib/storage/hooks'
import { activeDatesFrom } from '../lib/storage/activity'
import { computeCurrentStreak } from '../lib/learning/streak'
import { todayKey } from '../lib/dates'
import { applyUpdate, getUpdateState, initPwa, subscribeToUpdate } from '../lib/pwa'
import './app-shell.css'

type NavItem = {
  to: string
  label: string
  shortLabel: string
  icon: IconName
  match: (pathname: string) => boolean
}

export function isLearnerRoute(pathname: string): boolean {
  return (
    pathname === '/home' ||
    pathname.startsWith('/subject/') ||
    pathname === '/review' ||
    pathname.startsWith('/tech')
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { profile, profileId, clearProfile } = useProfile()
  const location = useLocation()
  const inLearnerArea = Boolean(profile) && isLearnerRoute(location.pathname)
  const inLesson = location.pathname.startsWith('/lesson/')

  const cards = useReviewCards(profileId)
  const activity = useActivity(profileId)
  const progress = useLessonProgressList(profileId)

  const dueCount = useMemo(
    () => cards.filter((card) => card.dueAt <= todayKey()).length,
    [cards],
  )
  const xp = useMemo(() => activity.reduce((sum, day) => sum + day.xp, 0), [activity])
  const streak = useMemo(
    () => computeCurrentStreak(activeDatesFrom(activity), todayKey()),
    [activity],
  )
  const mastered = useMemo(() => progress.filter((item) => item.mastered).length, [progress])

  const navItems = useMemo<NavItem[]>(
    () => [
      {
        to: '/home',
        label: 'Home',
        shortLabel: 'Home',
        icon: 'home',
        match: (pathname) => pathname === '/home' || pathname.startsWith('/subject/'),
      },
      {
        to: '/review',
        label: dueCount > 0 ? `Review (${dueCount})` : 'Review',
        shortLabel: 'Review',
        icon: 'review',
        match: (pathname) => pathname === '/review',
      },
      {
        to: '/tech',
        label: 'Tech track',
        shortLabel: 'Tech',
        icon: 'terminal',
        match: (pathname) => pathname.startsWith('/tech'),
      },
      {
        to: '/parent',
        label: 'Parent area',
        shortLabel: 'Parent',
        icon: 'shield',
        match: (pathname) => pathname.startsWith('/parent'),
      },
    ],
    [dueCount],
  )

  return (
    <div className={`shell${inLearnerArea ? ' shell--with-nav' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="topbar">
        <div className="topbar__inner">
          <Link to={profile ? '/home' : '/'} className="brand" aria-label="Study Portal home">
            <span className="brand__mark" aria-hidden="true">
              S
            </span>
            <span className="brand__word">
              Study<span className="brand__word-accent">Portal</span>
            </span>
          </Link>

          {profile ? (
            <div className="topbar__right">
              {inLearnerArea ? (
                <div className="topbar__stats" aria-label="Your progress">
                  <span className="pill pill--brand" title="Experience points">
                    <Icon name="sparkles" size={16} />
                    <span>{xp} XP</span>
                  </span>
                  <span className="pill pill--accent" title="Days in a row">
                    <Icon name="flame" size={16} />
                    <span>{streak}</span>
                    <span className="sr-only"> day streak</span>
                  </span>
                </div>
              ) : null}
              <div className="profile-chip">
                <Avatar nickname={profile.nickname} avatarId={profile.avatarId} size="sm" />
                <span className="profile-chip__text">
                  <span className="profile-chip__name">{profile.nickname}</span>
                  <span className="profile-chip__meta">{mastered} mastered</span>
                </span>
                <Button variant="ghost" size="sm" onClick={clearProfile} aria-label="Switch learner">
                  <span className="switch-learner__long">Switch learner</span>
                  <span className="switch-learner__short" aria-hidden="true">
                    Switch
                  </span>
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      <div className="shell__body">
        {inLearnerArea ? (
          <nav className="sidenav" aria-label="Study navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `sidenav__link${isActive || item.match(location.pathname) ? ' sidenav__link--active' : ''}`
                }
              >
                <Icon name={item.icon} size={20} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        ) : null}

        <main id="main" className="shell__main">
          {children}
        </main>
      </div>

      {inLearnerArea ? (
        <nav className="bottomnav" aria-label="Study navigation">
          {navItems.map((item) => {
            const active = item.match(location.pathname)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`bottomnav__link${active ? ' bottomnav__link--active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon name={item.icon} size={22} />
                <span>{item.shortLabel}</span>
              </NavLink>
            )
          })}
        </nav>
      ) : null}

      {inLesson ? null : <UpdateNotice />}
    </div>
  )
}

function UpdateNotice() {
  const [needRefresh, setNeedRefresh] = useState(getUpdateState())

  useEffect(() => {
    initPwa()
    return subscribeToUpdate(setNeedRefresh)
  }, [])

  if (!needRefresh) return null

  return (
    <div className="update-notice" role="status">
      <span>A new version is ready.</span>
      <Button size="sm" variant="secondary" onClick={() => void applyUpdate()}>
        Update now
      </Button>
    </div>
  )
}
