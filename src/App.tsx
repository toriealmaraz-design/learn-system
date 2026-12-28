import { isFeatureEnabled } from './lib/flags'
import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from './components/app-shell'
import { ToastProvider } from './components/toast'
import { ButtonLink } from './components/button'
import { Card } from './components/card'
import { Loader } from './components/loader'
import { AddCourse } from './features/dashboard/AddCourse'
import { Cart } from './features/dashboard/Cart'
import { EnrolledCourses } from './features/dashboard/EnrolledCourses'
import { Instructor } from './features/dashboard/Instructor'
import { EditCourse } from './features/dashboard/EditCourse'
import { MyCourses } from './features/dashboard/MyCourses'
import { ProfileProvider, useProfile } from './lib/profile-context'
import { AuthProvider } from './lib/auth/context'
import { clearLocalPupilSession, getLocalPupilSession, getPupilMe } from './lib/pupil/session'
import { CompleteOnboardingPage } from './features/auth/complete-onboarding'

// Each big screen loads on demand, keeping the first download small on slow connections.
const SignInPage = lazy(() =>
  import('./features/auth/signin-page').then((module) => ({ default: module.SignInPage })),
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

const GuardianView = lazy(() => import('./features/expansion/guardian').then(m => ({ default: m.GuardianView })))
const TestsPage = lazy(() => import('./features/expansion/tests').then(m => ({ default: m.TestsPage })))
const CertificatesPage = lazy(() => import('./features/expansion/certificates').then(m => ({ default: m.CertificatesPage })))
const OfflinePacksPage = lazy(() => import('./features/expansion/packs').then(m => ({ default: m.OfflinePacksPage })))
const ExpansionAdmin = lazy(() => import('./features/expansion/admin').then(m => ({ default: m.ExpansionAdmin })))

function RouteLoading() {
  return <Loader full label="Loading..." />
}

function RequireProfile({ children }: { children: ReactNode }) {
  const { profile, ready } = useProfile()
  if (!ready) return <RouteLoading />
  // No local profile yet (new device / first time on this browser) -> quick local setup.
  // This does NOT require a class code and does NOT re-create a school account.
  if (!profile) return <Navigate to="/signin" replace />

  const { accountType } = profile

  // Instructor/Admin routes
  if (accountType === 'instructor' || accountType === 'admin') {
    return <>{children}</>
  }

  // Students: allow access even without classId (class code is no longer required).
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

/** Verifies the pupil's approval status on boot; offline errors leave local access intact. */
function PupilSessionCheck() {
  useEffect(() => {
    if (!getLocalPupilSession()) return
    let active = true
    void getPupilMe().then((result) => {
      if (!active || !result) return
      if (result.pupil.status !== 'approved' && result.pupil.status !== 'active') {
        clearLocalPupilSession()
        window.location.assign('/signin')
      }
    })
    return () => { active = false }
  }, [])
  return null
}

/** Must render inside ProfileProvider, otherwise the profile is always empty. */
function AppRoutes() {
  const { profile } = useProfile()
  return (
              <Suspense fallback={<RouteLoading />}>
                  <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/start" element={<Navigate to="/signin" replace />} />
                  <Route path="/setup" element={<Navigate to="/signin" replace />} />
                  <Route path="/signin" element={<SignInPage />} />
                  <Route path="/complete-onboarding" element={<CompleteOnboardingPage />} />
                  <Route path="/complete-onboarding" element={<CompleteOnboardingPage />} />
                  <Route path="/join" element={<Navigate to="/signin" replace />} />
                  <Route path="/admin/signin" element={<Navigate to="/signin" replace />} />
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
                  {/* Student-specific routes */}
                  {profile?.accountType === 'student' && (
                    <>
                      <Route path="/progress" element={guard(<ProgressPage />)} />
                      <Route path="/badges" element={guard(<BadgesPage />)} />
                      <Route path="/profile" element={guard(<ProfilePage />)} />
                      <Route path="/settings" element={guard(<SettingsPage />)} />
                      <Route path="/dashboard/enrolled-courses" element={guard(<EnrolledCourses />)} />
                      <Route path="/dashboard/cart" element={guard(<Cart />)} />
                    </>
                  )}

                  {/* Instructor-specific routes */}
                  {(profile?.accountType === 'instructor' || profile?.accountType === 'admin') && (
                    <>
                      <Route path="/dashboard/add-course" element={<AddCourse />} />
                      <Route path="/dashboard/my-courses" element={guard(<MyCourses />)} />
                      <Route path="/dashboard/instructor" element={guard(<Instructor />)} />
                      <Route path="/dashboard/edit-course/:courseId" element={<EditCourse />} />
                    </>
                  )}

                  <Route path="/tech" element={guard(<TechTrack />)} />
                  <Route path="/tech/typing" element={guard(<TypingTrainer />)} />
                  <Route path="/tech/coding" element={guard(<CodingPlayground />)} />
                  <Route path="/tech/data-lab" element={guard(<DataLab />)} />
                  {isFeatureEnabled('guardianView') && <Route path="/guardian" element={<GuardianView />} />}
                  {isFeatureEnabled('unitTermTests') && <Route path="/tests" element={guard(<TestsPage />)} />}
                  {isFeatureEnabled('certificates') && <Route path="/certificates" element={guard(<CertificatesPage />)} />}
                  {isFeatureEnabled('offlineLessonPacks') && <Route path="/offline-packs" element={guard(<OfflinePacksPage />)} />}
                  {(isFeatureEnabled('guardianView') || isFeatureEnabled('unitTermTests') || isFeatureEnabled('certificates')) && <Route path="/admin/expansions" element={<ExpansionAdmin />} />}
                  <Route path="/parent" element={<ParentArea />} />
                  <Route path="/parent/preview/:lessonId" element={<ParentLessonPreview />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <PupilSessionCheck />
      <ScrollToTop />
      <AuthProvider>
        <ProfileProvider>
          <ToastProvider>
            <AppShell>
              <AppRoutes />
            </AppShell>
          </ToastProvider>
        </ProfileProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
