import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Icon, type IconName } from './icon'
import { Avatar } from './avatar'
import { Button } from './button'
import { useProfile } from '../lib/profile-context'
import { getLocalPupilSession, signOutPupil } from '../lib/pupil/session'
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
    pathname === '/tests' || pathname === '/certificates' || pathname === '/offline-packs' ||
    pathname === '/home' ||
    pathname.startsWith('/subject/') ||
    pathname === '/review' ||
    pathname === '/progress' ||
    pathname === '/badges' ||
    pathname === '/profile' ||
    pathname === '/settings' ||
    pathname === '/ai' ||
    pathname === '/focus' ||
    pathname === '/courses' ||
    pathname === '/podcasts' ||
    pathname === '/quiz' ||
    pathname === '/rooms' ||
    pathname.startsWith('/tech')
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { profile, profileId, clearProfile } = useProfile()
  const location = useLocation()
  const signedInPupil = getLocalPupilSession()

  async function onSignOut() {
    await signOutPupil()
    clearProfile()
    // Full navigation avoids the /home guard redirecting before sign-in loads.
    window.location.assign('/signin')
  }
  const inLearnerArea = Boolean(profile) && isLearnerRoute(location.pathname) && location.pathname !== '/home'
  const inLesson = location.pathname.startsWith('/lesson/')

  const [moreOpen, setMoreOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('sidebar:collapsed')
      if (stored !== null) return stored === '1'
    } catch {
      /* ignore */
    }
    return typeof window !== 'undefined' && window.innerWidth < 1024
  })

  useEffect(() => {
    try {
      localStorage.setItem('sidebar:collapsed', sidebarCollapsed ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [sidebarCollapsed])

  useEffect(() => {
    setMoreOpen(false)
  }, [location.pathname])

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
      { to: '/home', label: 'Home', shortLabel: 'Home', icon: 'home', match: (p) => p === '/home' || p.startsWith('/subject/') },
      { to: '/review', label: dueCount > 0 ? `Review (${dueCount})` : 'Review', shortLabel: 'Review', icon: 'review', match: (p) => p === '/review' },
      { to: '/ai', label: 'Ask AI', shortLabel: 'AI', icon: 'sparkles', match: (p) => p === '/ai' },
      { to: '/focus', label: 'Focus', shortLabel: 'Focus', icon: 'clock', match: (p) => p === '/focus' },
      { to: '/courses', label: 'Courses', shortLabel: 'Courses', icon: 'book', match: (p) => p === '/courses' },
      { to: '/podcasts', label: 'Podcasts', shortLabel: 'Podcasts', icon: 'volume', match: (p) => p === '/podcasts' },
      { to: '/quiz', label: 'Quiz', shortLabel: 'Quiz', icon: 'target', match: (p) => p === '/quiz' },
      { to: '/rooms', label: 'Rooms', shortLabel: 'Rooms', icon: 'user', match: (p) => p === '/rooms' },
      { to: '/progress', label: 'Progress', shortLabel: 'Progress', icon: 'target', match: (p) => p === '/progress' || p === '/badges' },
      { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: 'info', match: (p) => p === '/settings' || p === '/profile' },
    ],
    [dueCount],
  )

  const primaryNav = navItems.slice(0, 5)
  const overflowNav = navItems.slice(5)

  const isAdmin = location.pathname.startsWith('/admin')
  const hideTopbar = location.pathname === '/' || isAdmin || location.pathname === '/home'

  return (
    <div className={`shell${inLearnerArea ? ' shell--with-nav' : ''}${isAdmin ? ' shell--admin' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      {!hideTopbar ? (
      <header className="topbar">
        <div className="topbar__inner">
          <Link to={profile ? '/home' : '/'} className="brand" aria-label="NexusLearn home">
            <span className="brand__mark" aria-hidden="true">
              N
            </span>
            <span className="brand__word">
              Nexus<span className="brand__word-accent">Learn</span>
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
                {signedInPupil ? (
                  <Button variant="ghost" size="sm" onClick={() => void onSignOut()} aria-label="Sign out">
                    <span className="switch-learner__long">Sign out</span>
                    <span className="switch-learner__short" aria-hidden="true">
                      Out
                    </span>
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </header>
      ) : null}

      <div className="shell__body">
        {inLearnerArea ? (
          <nav className={`sidenav${sidebarCollapsed ? ' sidenav--collapsed' : ''}`} aria-label="Study navigation">
            <button
              type="button"
              className="sidenav__toggle"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!sidebarCollapsed}
            >
              <Icon name={sidebarCollapsed ? 'chevronRight' : 'chevronLeft'} size={18} />
            </button>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `sidenav__link${isActive || item.match(location.pathname) ? ' sidenav__link--active' : ''}`
                }
                title={sidebarCollapsed ? item.label : undefined}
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
        <>
        <nav className="bottomnav" aria-label="Study navigation">
          {primaryNav.map((item) => {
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
          {overflowNav.length > 0 ? (
            <button
              type="button"
              className={`bottomnav__link${overflowNav.some((item) => item.match(location.pathname)) ? ' bottomnav__link--active' : ''}`}
              onClick={() => setMoreOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
            >
              <Icon name="more" size={22} />
              <span>More</span>
            </button>
          ) : null}
        </nav>

        {moreOpen ? (
          <div className="more-menu" role="dialog" aria-modal="true" aria-label="More navigation">
            <button
              type="button"
              className="more-menu__backdrop"
              aria-label="Close menu"
              onClick={() => setMoreOpen(false)}
            />
            <div className="more-menu__sheet">
              {overflowNav.map((item) => {
                const active = item.match(location.pathname)
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`more-menu__link${active ? ' more-menu__link--active' : ''}`}
                    onClick={() => setMoreOpen(false)}
                  >
                    <Icon name={item.icon} size={20} />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </div>
          </div>
        ) : null}
        </>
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
