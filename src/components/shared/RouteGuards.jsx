import { Loader2 } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import styles from './RouteGuards.module.css'

function AuthLoadingScreen() {
  return (
    <div className={styles.loadingScreen} role="status" aria-live="polite">
      <Loader2 className={styles.spinner} size={28} aria-hidden="true" />
      <p className={styles.loadingText}>Loading your PaySplit session...</p>
    </div>
  )
}

/**
 * Restricts nested routes to authenticated users.
 */
export function ProtectedRoute() {
  const location = useLocation()
  const { isAuthenticated, isInitializing } = useAuth()

  if (isInitializing) {
    return <AuthLoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

/**
 * Redirects authenticated users away from public login/signup modals.
 */
export function PublicOnlyRoute() {
  const { isAuthenticated, isInitializing } = useAuth()

  if (isInitializing) {
    return <AuthLoadingScreen />
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
