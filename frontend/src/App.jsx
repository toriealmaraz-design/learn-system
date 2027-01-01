/**
 * NexusLearn Platform — Master Client Router & Context Wrapper
 */
import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CartProvider } from './context/CartContext';
import { Layout, ClipboardList, BarChart3, Users, FolderOpen, LogOut, Link2, BookOpen, PlusCircle, DollarSign, ShoppingBag, User, Brain, Trophy, ShoppingCart, Sun, Moon, Search, Gamepad2 } from 'lucide-react';
import { ToastProvider } from './components/common/Toast';
import NexaWidget from './components/NexaWidget';
import OnboardingTour from './components/tour/OnboardingTour';

// ─── Page components ─────────────────────────────────────────
import PublicLanding from './pages/public/Landing';
const LoginPage = lazy(() => import('./pages/public/Login'));
const RegisterPage = lazy(() => import('./pages/public/Register'));
const ForgotPasswordPage = lazy(() => import('./pages/public/ForgotPassword'));
const ResetPasswordPage = lazy(() => import('./pages/public/ResetPassword'));
const Catalog = lazy(() => import('./pages/public/Catalog'));
const CourseDetail = lazy(() => import('./pages/public/CourseDetail'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const StudentDashboard = lazy(() => import('./pages/student/Dashboard'));
const CourseBuilder = lazy(() => import('./pages/creator/CourseBuilder'));
const CoursePlayer = lazy(() => import('./pages/student/CoursePlayer'));
const Nexa = lazy(() => import('./pages/public/Nexa'));
const Profile = lazy(() => import('./pages/public/Profile'));
const StudentProfile = lazy(() => import('./pages/student/Profile'));
const AdminStaging = lazy(() => import('./pages/admin/StagingQueue'));
const AdminCourseApprovalDetail = lazy(() => import('./pages/admin/CourseApprovalDetail'));
const AdminMetrics = lazy(() => import('./pages/admin/MetricsDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/UserGrid'));
const AdminAssets = lazy(() => import('./pages/admin/AssetsManager'));
const AdminNexaSettings = lazy(() => import('./pages/admin/NexaSettings'));
const AdminAds = lazy(() => import('./pages/admin/AdManager'));
const AdminGitHubSearch = lazy(() => import('./pages/admin/AdminGitHubSearch'));
const CartPage = lazy(() => import('./pages/public/Cart'));
const CheckoutPage = lazy(() => import('./pages/public/Checkout'));
const StudentCertificate = lazy(() => import('./pages/student/Certificate'));
const StudentReviews = lazy(() => import('./pages/student/CourseReviews'));
const StudentNexaHistory = lazy(() => import('./pages/student/NexaChatHistory'));
const StudentGameGallery = lazy(() => import('./pages/student/GameGallery'));

// ─── Loading fallback ────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ─── Error Boundary ───────────────────────────────────────────
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('[NexusLearn Error]', error, info?.componentStack);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] flex items-center justify-center">
          <div className="text-center max-w-md p-6">
            <div className="mb-4 flex justify-center">
              <svg className="w-12 h-12 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Something went wrong</h1>
            <p className="text-slate-500 dark:text-white/50 text-sm mb-4 font-mono">{this.state.error?.message}</p>
            <button
              onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
              className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl text-sm font-medium"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Portal Logo ──────────────────────────────────────────────
function PortalLogo({ portal }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <div className="w-8 h-8 bg-[#7C3AED] rounded-lg flex items-center justify-center flex-shrink-0">
        <span className="text-black font-bold text-sm">N</span>
      </div>
      <div>
        <span className="font-bold text-slate-900 dark:text-white">NexusLearn</span>
        <p className="text-xs text-slate-400 dark:text-white/40">{portal}</p>
      </div>
    </Link>
  );
}

// ─── Student Layout ───────────────────────────────────────────
function StudentLayout({ children }) {
  const { logout } = useAuth();
  const { dark, toggle } = useTheme();
  const location = useLocation();
  const navItems = [
    { href: '/student', icon: Layout, label: 'Dashboard' },
    { href: '/student/orders', icon: ShoppingBag, label: 'Orders' },
    { href: '/student/games', icon: Gamepad2, label: 'Games' },
    { href: '/student/profile', icon: User, label: 'Profile' },
    { href: '/nexa', icon: Brain, label: 'Nexa AI' },
  ];
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-white flex flex-col md:flex-row">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <aside className="w-60 min-h-screen bg-slate-100 dark:bg-[#0B1120] border-r border-slate-200 dark:border-white/5 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-slate-200 dark:border-white/5">
            <PortalLogo portal="Student" />
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((n) => <NavItem key={n.href} href={n.href} icon={n.icon} label={n.label} />)}
          </nav>
          <div className="p-3 border-t border-slate-200 dark:border-white/5 space-y-1">
            <button onClick={toggle} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all w-full">
              {dark ? <Sun className="w-4 h-4 flex-shrink-0" /> : <Moon className="w-4 h-4 flex-shrink-0" />}
              <span>{dark ? 'Light mode' : 'Dark mode'}</span>
            </button>
            <button onClick={logout} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all w-full">
              <LogOut className="w-4 h-4 flex-shrink-0" /><span>Logout</span>
            </button>
          </div>
        </aside>
      </div>
      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-30 bg-slate-100 dark:bg-[#0B1120] border-b border-slate-200 dark:border-white/5 px-4 py-3 flex items-center justify-between">
        <PortalLogo portal="Student" />
        <div className="flex items-center gap-2">
          <button onClick={toggle} className="p-2 rounded-lg text-slate-600 dark:text-white/60">
            {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button onClick={logout} className="p-2 rounded-lg text-slate-600 dark:text-white/60">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-auto">
        <Suspense fallback={<PageLoader />}>{children}</Suspense>
      </main>
      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-100 dark:bg-[#0B1120] border-t border-slate-200 dark:border-white/5 flex justify-around px-2 py-2">
        {navItems.map((n) => {
          const Icon = n.icon;
          const active = location.pathname === n.href || (n.href !== '/' && location.pathname.startsWith(n.href));
          return (
            <Link key={n.href} to={n.href} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-xs ${active ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500 dark:text-white/50'}`}>
              <Icon className="w-5 h-5" />
              <span>{n.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

// ─── Nav Item (updated active detection) ──────────────────────
function NavItem({ href, icon: Icon, label }) {
  const location = useLocation();
  const isActive = location.pathname === href || (href !== '/' && location.pathname.startsWith(href));
  return (
    <Link
      to={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150
        ${isActive ? 'bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
    >
      {Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
      <span>{label}</span>
    </Link>
  );
}

// ─── Admin Layout (updated logout) ────────────────────────────
function AdminLayout({ children }) {
  const { logout } = useAuth();
  const { dark, toggle } = useTheme();
  const location = useLocation();
  const navItems = [
    { href: '/admin', icon: Layout, label: 'Dashboard' },
    { href: '/admin/staging', icon: ClipboardList, label: 'Staging' },
    { href: '/admin/course/new', icon: PlusCircle, label: 'Create' },
    { href: '/admin/metrics', icon: BarChart3, label: 'Metrics' },
    { href: '/admin/users', icon: Users, label: 'Users' },
    { href: '/admin/assets', icon: FolderOpen, label: 'Assets' },
    { href: '/admin/nexa-settings', icon: Brain, label: 'Nexa' },
    { href: '/admin/ads', icon: ShoppingBag, label: 'Ads' },
    { href: '/admin/github-search', icon: Search, label: 'GitHub Finder' },
    { href: '/profile', icon: User, label: 'Profile' },
  ];
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-white flex flex-col md:flex-row">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <aside className="w-60 min-h-screen bg-slate-100 dark:bg-[#0B1120] border-r border-slate-200 dark:border-white/5 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-slate-200 dark:border-white/5">
            <PortalLogo portal="Admin" />
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((n) => <NavItem key={n.href} href={n.href} icon={n.icon} label={n.label} />)}
          </nav>
          <div className="p-3 border-t border-slate-200 dark:border-white/5 space-y-1">
            <button onClick={toggle} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all w-full">
              {dark ? <Sun className="w-4 h-4 flex-shrink-0" /> : <Moon className="w-4 h-4 flex-shrink-0" />}
              <span>{dark ? 'Light mode' : 'Dark mode'}</span>
            </button>
            <button onClick={logout} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all w-full">
              <LogOut className="w-4 h-4 flex-shrink-0" /><span>Logout</span>
            </button>
          </div>
        </aside>
      </div>
      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-30 bg-slate-100 dark:bg-[#0B1120] border-b border-slate-200 dark:border-white/5 px-4 py-3 flex items-center justify-between">
        <PortalLogo portal="Admin" />
        <div className="flex items-center gap-2">
          <button onClick={toggle} className="p-2 rounded-lg text-slate-600 dark:text-white/60">
            {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button onClick={logout} className="p-2 rounded-lg text-slate-600 dark:text-white/60">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-auto">
        <Suspense fallback={<PageLoader />}>{children}</Suspense>
      </main>
      {/* Mobile bottom nav (scrollable) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-100 dark:bg-[#0B1120] border-t border-slate-200 dark:border-white/5 overflow-x-auto">
        <div className="flex gap-1 px-2 py-2 min-w-max">
          {navItems.map((n) => {
            const Icon = n.icon;
            const active = location.pathname === n.href || (n.href !== '/' && location.pathname.startsWith(n.href));
            return (
              <Link key={n.href} to={n.href} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-xs whitespace-nowrap ${active ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500 dark:text-white/50'}`}>
                <Icon className="w-5 h-5" />
                <span>{n.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

// ─── Protected Route ──────────────────────────────────────────
function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const roleRoutes = { ADMIN: '/admin', STUDENT: '/student' };
    return <Navigate to={roleRoutes[user.role] || '/'} replace />;
  }
  return children;
}

function PublicRoute({ children }) {
  return children;
}

// ─── App Router ──────────────────────────────────────────────
export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
          <CartProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<PublicLanding />} />
                <Route path="/login" element={<Suspense fallback={<PageLoader />}><PublicRoute><LoginPage /></PublicRoute></Suspense>} />
                <Route path="/register" element={<Suspense fallback={<PageLoader />}><PublicRoute><RegisterPage /></PublicRoute></Suspense>} />
                <Route path="/forgot-password" element={<Suspense fallback={<PageLoader />}><PublicRoute><ForgotPasswordPage /></PublicRoute></Suspense>} />
                <Route path="/reset-password" element={<Suspense fallback={<PageLoader />}><PublicRoute><ResetPasswordPage /></PublicRoute></Suspense>} />
                <Route path="/course/:courseId" element={<Suspense fallback={<PageLoader />}><CourseDetail /></Suspense>} />
                <Route path="/courses" element={<Suspense fallback={<PageLoader />}><Catalog /></Suspense>} />
                <Route path="/cart" element={<Suspense fallback={<PageLoader />}><CartPage /></Suspense>} />
                <Route path="/checkout" element={<Suspense fallback={<PageLoader />}><CheckoutPage /></Suspense>} />
                <Route path="/nexa" element={<Suspense fallback={<PageLoader />}><PublicRoute><Nexa /></PublicRoute></Suspense>} />
                <Route path="/profile" element={<Suspense fallback={<PageLoader />}><ProtectedRoute><Profile /></ProtectedRoute></Suspense>} />
                <Route path="/student/games" element={<Suspense fallback={<PageLoader />}><ProtectedRoute allowedRoles={['STUDENT']}><StudentLayout><StudentGameGallery /></StudentLayout></ProtectedRoute></Suspense>} />
                <Route path="/student/profile" element={<Suspense fallback={<PageLoader />}><ProtectedRoute allowedRoles={['STUDENT']}><StudentLayout><StudentProfile /></StudentLayout></ProtectedRoute></Suspense>} />
                <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminDashboard /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/staging" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminStaging /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/course/:courseId/review" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminCourseApprovalDetail /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/metrics" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminMetrics /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminUsers /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/assets" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminAssets /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/nexa-settings" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminNexaSettings /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/ads" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminAds /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/github-search" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminGitHubSearch /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/course/new" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><CourseBuilder /></AdminLayout></ProtectedRoute>} />
                <Route path="/admin/course/:courseId/edit" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><CourseBuilder /></AdminLayout></ProtectedRoute>} />
                <Route path="/student" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentLayout><StudentDashboard /></StudentLayout></ProtectedRoute>} />
                <Route path="/student/course/:courseId" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentLayout><CoursePlayer /></StudentLayout></ProtectedRoute>} />
                <Route path="/student/course/:courseId/certificate" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentLayout><StudentCertificate /></StudentLayout></ProtectedRoute>} />
                <Route path="/student/course/:courseId/review" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentLayout><StudentReviews /></StudentLayout></ProtectedRoute>} />
                <Route path="/student/nexa-history" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentLayout><StudentNexaHistory /></StudentLayout></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <NexaWidget />
              <OnboardingTourWrapper />
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

// Separate component so it can use useAuth inside the AuthProvider tree
function OnboardingTourWrapper() {
  const { user } = useAuth();
  if (!user) return null;
  return <OnboardingTour role={user.role} />;
}
