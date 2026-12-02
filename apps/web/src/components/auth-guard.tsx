/**
 * AuthGuard — protects routes that require authentication.
 * Currently redirects to /connexion when the user is not signed in.
 * Phase 5 adds JWT token validation and refresh logic here.
 */

import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/providers/auth-provider'

export function AuthGuard() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate replace state={{ from: location }} to="/connexion" />
  }

  return <Outlet />
}
