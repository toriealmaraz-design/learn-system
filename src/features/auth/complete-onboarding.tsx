import { Navigate } from 'react-router-dom'
import { getLocalPupilSession } from '../../lib/pupil/session'

/**
 * Onboarding is no longer a separate screen.
 * Existing learners go straight to the dashboard. Everyone else goes to the one sign-in page.
 */
export function CompleteOnboardingPage() {
  return <Navigate to={getLocalPupilSession() ? '/home' : '/signin?tab=signup'} replace />
}
