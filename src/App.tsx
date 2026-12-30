import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from './components/app-shell'
import { ErrorBoundary } from './components/error-boundary'
import { ToastProvider } from './components/toast'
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
const HomeDashboard = lazy(() =>
  import('./features/dashboard/dashboard').then((module) => ({ default: module.Dashboard })),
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
const ShareProgressView = lazy(() => import('./features/profiles/share-view').then(m => ({ default: m.ShareProgressView })))
const SettingsPage = lazy(() => import('./features/profiles/learner-pages').then(m => ({ default: m.SettingsPage })))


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
const AiTutor = lazy(() => import('./features/ai/ai-tutor').then((m) => ({ default: m.AiTutor })))
const AiSettings = lazy(() => import('./features/ai/ai-settings').then((m) => ({ default: m.AiSettings })))
const AiWidget = lazy(() => import('./features/ai/ai-widget').then((m) => ({ default: m.AiWidget })))
const FocusTimer = lazy(() => import('./features/focus/focus-timer').then((m) => ({ default: m.FocusTimer })))
const CoursesPage = lazy(() => import('./features/courses/courses').then((m) => ({ default: m.CoursesPage })))
const CoursePlayerPage = lazy(() => import('./features/course-player/course-player').then((m) => ({ default: m.CoursePlayer })))
const PodcastsPage = lazy(() => import('./features/podcasts/podcasts').then((m) => ({ default: m.PodcastsPage })))
const QuizPage = lazy(() => import('./features/quiz/quiz').then((m) => ({ default: m.QuizPage })))
const RoomsPage = lazy(() => import('./features/rooms/rooms').then((m) => ({ default: m.RoomsPage })))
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
const ParentLessonPreview = lazy(() =>
  import('./features/parent/lesson-preview').then((module) => ({
    default: module.ParentLessonPreview,
  })),
)
const AuthScreen = lazy(() =>
  import('./features/auth/auth-screen').then((module) => ({ default: module.AuthScreen })),
)
const CurriculumPage = lazy(() =>
  import('./features/curriculum/curriculum-page').then((module) => ({ default: module.CurriculumPage })),
)

const LmsAdmin = lazy(() =>
  import('./features/lms/lms-admin').then((module) => ({ default: module.LmsAdmin })),
)

const TestsPage = lazy(() => import('./features/expansion/tests').then(m => ({ default: m.TestsPage })))
const CertificatesPage = lazy(() => import('./features/expansion/certificates').then(m => ({ default: m.CertificatesPage })))
const OfflinePacksPage = lazy(() => import('./features/expansion/packs').then(m => ({ default: m.OfflinePacksPage })))
const ExpansionAdmin = lazy(() => import('./features/expansion/admin').then(m => ({ default: m.ExpansionAdmin })))

function AdminDashboardRedirect() {
  useEffect(() => {
    window.location.replace('/admin/index.html')
  }, [])
  return <Loader full label="Loading..." />
}

function RouteLoading() {
  const location = useLocation()
  const publicPath =
    location.pathname === '/' ||
    location.pathname === '/signin' ||
    location.pathname === '/privacy' ||
    location.pathname === '/help' ||
    location.pathname === '/complete-onboarding' ||
    location.pathname.startsWith('/share/')
  // No loader before sign-in: morph between pages instead.
  if (publicPath || !getLocalPupilSession()) return null
  return <Loader full label="Loading..." />
}

function RequireProfile({ children }: { children: ReactNode }) {
  const { profile, ready } = useProfile()
  // Loader only shows once a learner is signed in. Before sign-in, show nothing.
  if (!ready) {
    if (!getLocalPupilSession()) return null
    return <RouteLoading />
  }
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
function pageTitleFor(pathname: string): string {
  const exact: Record<string, string> = {
    '/': 'NexusLearn — Learn it. Try it. Remember it.',
    '/home': 'Home — NexusLearn',
    '/progress': 'Progress — NexusLearn',
    '/badges': 'Badges — NexusLearn',
    '/profile': 'Profile — NexusLearn',
    '/settings': 'Settings — NexusLearn',
    '/review': 'Review — NexusLearn',
    '/curriculum': 'Curriculum — NexusLearn',
    '/lms': 'Admin Console — NexusLearn',
    '/signin': 'Sign in — NexusLearn',
    '/tests': 'Tests — NexusLearn',
    '/certificates': 'Certificates — NexusLearn',
    '/offline-packs': 'Offline packs — NexusLearn',
    '/tech': 'Tech track — NexusLearn',
    '/ai': 'AI tutor — NexusLearn',
    '/focus': 'Focus timer — NexusLearn',
    '/courses': 'My courses — NexusLearn',
    '/podcasts': 'Podcasts — NexusLearn',
    '/quiz': 'Quiz — NexusLearn',
    '/rooms': 'Study rooms — NexusLearn',
    '/tech/typing': 'Typing Tutor — NexusLearn',
    '/tech/coding': 'Coding Playground — NexusLearn',
    '/tech/data-lab': 'Data Lab — NexusLearn',
    '/privacy': 'Privacy — NexusLearn',
    '/help': 'Help — NexusLearn',
    '/account': 'Account — NexusLearn',
    '/complete-onboarding': 'Complete onboarding — NexusLearn',
  }
  if (exact[pathname]) return exact[pathname]
  if (pathname.startsWith('/subject/')) return 'Subject — NexusLearn'
  if (pathname.startsWith('/lesson/')) return 'Lesson — NexusLearn'
  if (pathname.startsWith('/course/')) return 'Course — NexusLearn'
  if (pathname.startsWith('/share/')) return 'Shared progress — NexusLearn'
  if (pathname.startsWith('/dashboard/')) return 'Dashboard — NexusLearn'
  if (pathname.startsWith('/admin')) return 'Admin — NexusLearn'
  if (pathname.startsWith('/tech')) return 'Tech track — NexusLearn'
  return 'NexusLearn'
}
function PageTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = pageTitleFor(pathname)
  }, [pathname])
  return null
}

function LandingRedirect() {
  if (typeof window !== 'undefined') {
    if (getLocalPupilSession()) {
      window.location.replace('/home')
    } else {
      window.location.replace('/landing.html')
    }
  }
  return null
}

function AppRoutes() {
  const { profile } = useProfile()
  return (
              <ErrorBoundary>
                <PageTitle />
                <Suspense fallback={<RouteLoading />}>
                  <Routes>
                  <Route path="/" element={<LandingRedirect />} />
                  <Route path="/start" element={<Navigate to="/signin" replace />} />
                  <Route path="/setup" element={<Navigate to="/signin" replace />} />
                  <Route path="/signin" element={<SignInPage />} />
                  <Route path="/complete-onboarding" element={<CompleteOnboardingPage />} />
                  <Route path="/join" element={<Navigate to="/signin" replace />} />
                  <Route path="/admin/signin" element={<Navigate to="/signin" replace />} />

                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/help" element={<HelpPage />} />
                  <Route path="/account" element={<AuthScreen />} />
                  <Route path="/curriculum" element={<CurriculumPage />} />
                  <Route path="/lms" element={<LmsAdmin />} />
                  <Route path="/home" element={guard(<HomeDashboard />)} />
                  <Route path="/subject/:subjectId" element={guard(<LessonPath />)} />
                  <Route path="/lesson/:lessonId" element={guard(<LessonPlayer />)} />
                  <Route path="/review" element={guard(<ReviewSession />)} />
                  {/* Student routes (available to all signed-in learners) */}
                  <Route path="/progress" element={guard(<ProgressPage />)} />
                  <Route path="/badges" element={guard(<BadgesPage />)} />
                  <Route path="/profile" element={guard(<ProfilePage />)} />
                  <Route path="/settings" element={guard(<SettingsPage />)} />
                  <Route path="/dashboard/enrolled-courses" element={guard(<EnrolledCourses />)} />
                  <Route path="/dashboard/cart" element={guard(<Cart />)} />

                  {/* Instructor routes */}
                  <Route path="/dashboard/add-course" element={guard(<AddCourse />)} />
                  <Route path="/dashboard/my-courses" element={guard(<MyCourses />)} />
                  <Route path="/dashboard/instructor" element={guard(<Instructor />)} />
                  <Route path="/dashboard/edit-course/:courseId" element={guard(<EditCourse />)} />

                  <Route path="/tech" element={guard(<TechTrack />)} />
                  <Route path="/tech/typing" element={guard(<TypingTrainer />)} />
                  <Route path="/tech/coding" element={guard(<CodingPlayground />)} />
                  <Route path="/tech/data-lab" element={guard(<DataLab />)} />
                  <Route path="/ai" element={guard(<AiTutor />)} />
                  <Route path="/admin/ai-settings" element={guard(<AiSettings />)} />
                  <Route path="/focus" element={guard(<FocusTimer />)} />
                  <Route path="/courses" element={guard(<CoursesPage />)} />
                  <Route path="/course/:courseId" element={guard(<CoursePlayerPage />)} />
                  <Route path="/podcasts" element={guard(<PodcastsPage />)} />
                  <Route path="/quiz" element={guard(<QuizPage />)} />
                  <Route path="/rooms" element={guard(<RoomsPage />)} />
                  <Route path="/admin" element={<AdminDashboardRedirect />} />
                  <Route path="/share/:code" element={<ShareProgressView />} />
                  <Route path="/tests" element={guard(<TestsPage />)} />
                  <Route path="/certificates" element={guard(<CertificatesPage />)} />
                  <Route path="/offline-packs" element={guard(<OfflinePacksPage />)} />
                  <Route path="/admin/expansions" element={<ExpansionAdmin />} />
                  <Route path="/admin/preview/:lessonId" element={<ParentLessonPreview />} />
                  <Route path="*" element={<Navigate to={profile ? '/home' : '/'} replace />} />
                </Routes>
                <Suspense fallback={null}>
                  <AiWidget />
                </Suspense>
                </Suspense>
              </ErrorBoundary>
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
