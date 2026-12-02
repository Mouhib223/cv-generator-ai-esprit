/**
 * AuthGuard — protects routes that require authentication.
 * Redirects to /connexion (remembering the target) when unauthenticated,
 * shows a loading state while the session is being silently restored.
 */

import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingState } from '@/components/feedback/loading-state'
import { useAuth } from '@/providers/auth-provider'

export function AuthGuard() {
  const { isAuthenticated, isRestoring } = useAuth()
  const location = useLocation()

  if (isRestoring) {
    return <LoadingState label="Restauration de la session" rows={2} />
  }

  if (!isAuthenticated) {
    return <Navigate replace state={{ from: location }} to="/connexion" />
  }

  return <Outlet />
}
