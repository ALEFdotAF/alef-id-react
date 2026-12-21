import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useALEF } from './useALEF.js'

export interface ProtectedRouteProps {
  children: ReactNode
  fallback?: ReactNode
  loadingFallback?: ReactNode
  redirectTo?: string
  navigate?: (destination: string) => void
}

function browserNavigate(destination: string): void {
  window.location.assign(destination)
}

export function ProtectedRoute({
  children,
  fallback = null,
  loadingFallback = null,
  redirectTo,
  navigate = browserNavigate,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useALEF()

  useEffect(() => {
    if (!isLoading && !isAuthenticated && redirectTo !== undefined) {
      navigate(redirectTo)
    }
  }, [isAuthenticated, isLoading, navigate, redirectTo])

  if (isLoading) return loadingFallback
  return isAuthenticated ? children : fallback
}
