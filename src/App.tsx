import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from './components/app-shell'
import { ToastProvider } from './components/toast'
import { ButtonLink } from './components/button'
import { Card } from './components/card'
import { ProfileProvider, useProfile } from './lib/profile-context'
import { AuthProvider } from './lib/auth/context'

// Each big screen loads on demand, keeping the first download small on slow connections.
const JoinPage = lazy(() =>
  import('./features/auth/join-page').then((module) => ({ default: module.JoinPage })),
)
const SignInPage = lazy(() =>
  import('./features/auth/signin-page').then((module) => ({ default: module.SignInPage })),
)
const AdminSignInPage = lazy(() =>
  import('./features/auth/admin-signin-page').then((module) => ({ default: module.AdminSignInPage })),
)
const PrivacyPage = lazy(() =>
  import('./features/info/simple-page').then((module) => ({ default: module.PrivacyPage })),
)
const HelpPage = lazy(() =>
  import('./features/info/simple-page').then((module) => ({ default: module.HelpPage })),
)
const ProgressPage = lazy(() => import('./features/profiles/learner-pages').then(m => ({ default: m.ProgressPage })))
const BadgesPage = lazy(() => import('./features/profiles/learner-pages').then(m => ({ default: m.BadgesPage })))
const ProfilePage = lazy(() => import('./features/profiles/learner-pages').then(m => ({ default: m.ProfilePage })))
const SettingsPage = lazy(() => import('./features/profiles/learner-pages').then(m => ({ default: m.SettingsPage })))
const AdminPage = lazy(() => import('./features/admin/admin-page').then(m => ({ default: m.AdminPage })))

const Dashboard = lazy(() =>
  import('./features/dashboard/dashboard').then((module) => ({ default: module.Dashboard })),
)
const LessonPath = lazy(() =>
  import('./features/lesson-path/lesson-path').then((module) => ({ default: module.LessonPath })),
)
const LessonPlayer = lazy(() =>
  import('./features/lesson-player/lesson-player').then((module) => ({ default: module.LessonPlayer })),
)
const ReviewSession = lazy(() =>
  import('./features/review/review').then((module) => ({ default: module.ReviewSession })),
)
const TechTrack = lazy(() =>
  import('./features/tech/tech-track').then((module) => ({ default: module.TechTrack })),
)
const TypingTrainer = lazy(() =>
  import('./features/tech/typing/typing-trainer').then((module) => ({ default: module.TypingTrainer })),
)
const CodingPlayground = lazy(() =>
  import('./features/tech/coding/coding-playground').then((module) => ({
    default: module.CodingPlayground,
  })),
)
const DataLab = lazy(() =>
  import('./features/tech/data-lab/data-lab').then((module) => ({ default: module.DataLab })),
)
const ParentArea = lazy(() =>
  import('./features/parent/parent-area').then((module) => ({ default: module.ParentArea })),
)
const ParentLessonPreview = lazy(() =>
  import('./features/parent/lesson-preview').then((module) => ({
    default: module.ParentLessonPreview,
  })),
)
const AuthScreen = lazy(() =>
  import('./features/auth/auth-screen').then((module) => ({ default: module.AuthScreen })),
)
const LandingPage = lazy(() =>
  import('./features/landing/landing').then((module) => ({ default: module.LandingPage })),
)

const CurriculumPage = lazy(() =>
  import('./features/curriculum/curriculum-page').then((module) => ({ default: module.CurriculumPage })),
)

const LmsAdmin = lazy(() =>
  import('./features/lms/lms-admin').then((module) => ({ default: module.LmsAdmin })),
)

function RouteLoading() {
  return (
    <div className="page">
      <p className="muted" role="status">
        Loading…
      </p>
    </div>
  )
}

function RequireProfile({ children }: { children: ReactNode }) {
  const { profile, ready } = useProfile()
  if (!ready) return <RouteLoading />
  if (!profile) return <Navigate to="/start" replace />
  return <>{children}</>
}

function NotFound() {
  return (
    <div className="page">
      <Card className="stack">
        <h1>Page not found</h1>
        <p className="muted">That page does not exist in Study Portal.</p>
        <div>
          <ButtonLink to="/">Go to the start</ButtonLink>
        </div>
      </Card>
    </div>
  )
}

const guard = (element: ReactNode) => <RequireProfile>{element}</RequireProfile>

/** A new screen starts at the top, so a lesson never opens half-way down the page. */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <ProfileProvider>
          <ToastProvider>
            <AppShell>
              <Suspense fallback={<RouteLoading />}>
                  <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/start" element={<Navigate to="/join" replace />} />
                  <Route path="/join" element={<JoinPage />} />
                  <Route path="/signin" element={<SignInPage />} />
                  <Route path="/admin/signin" element={<AdminSignInPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/help" element={<HelpPage />} />
                  <Route path="/account" element={<AuthScreen />} />
                  <Route path="/curriculum" element={<CurriculumPage />} />
                  <Route path="/lms" element={<LmsAdmin />} />
                  <Route path="/home" element={guard(<Dashboard />)} />
                  <Route path="/subject/:subjectId" element={guard(<LessonPath />)} />
                  <Route path="/lesson/:lessonId" element={guard(<LessonPlayer />)} />
                  <Route path="/review" element={guard(<ReviewSession />)} />
                  <Route path="/progress" element={guard(<ProgressPage />)} />
                  <Route path="/badges" element={guard(<BadgesPage />)} />
                  <Route path="/profile" element={guard(<ProfilePage />)} />
                  <Route path="/settings" element={guard(<SettingsPage />)} />
                  <Route path="/tech" element={guard(<TechTrack />)} />
                  <Route path="/tech/typing" element={guard(<TypingTrainer />)} />
                  <Route path="/tech/coding" element={guard(<CodingPlayground />)} />
                  <Route path="/tech/data-lab" element={guard(<DataLab />)} />
                  <Route path="/parent" element={<ParentArea />} />
                  <Route path="/parent/preview/:lessonId" element={<ParentLessonPreview />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </AppShell>
          </ToastProvider>
        </ProfileProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
