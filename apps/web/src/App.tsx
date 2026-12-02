import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/app-layout'
import { AuthGuard } from '@/components/auth-guard'
import { PublicLayout } from '@/components/public-layout'
import { AuthPage } from '@/pages/auth-page'
import { CvListPage } from '@/pages/cv-list-page'
import { DashboardPage } from '@/pages/dashboard-page'
import { HomePage } from '@/pages/home-page'
import { NotFoundPage } from '@/pages/not-found-page'
import { SettingsPage } from '@/pages/settings-page'
import { VersionHistoryPage } from '@/pages/version-history-page'

const CvEditorPage = lazy(() =>
  import('@/pages/cv-editor-page').then((m) => ({ default: m.CvEditorPage })),
)

const DesignSystemPage = lazy(async () => {
  const module = await import('@/features/design-system/design-system-page')
  return { default: module.DesignSystemPage }
})

const PageFallback = (
  <div className="flex min-h-64 items-center justify-center text-sm text-muted-foreground">
    Chargement…
  </div>
)

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route element={<PublicLayout />}>
        <Route element={<HomePage />} index />
        <Route element={<AuthPage mode="login" />} path="connexion" />
        <Route element={<AuthPage mode="signup" />} path="inscription" />
      </Route>

      {/* Protected app pages */}
      <Route element={<AuthGuard />}>
        <Route element={<AppLayout />} path="/app">
          <Route element={<DashboardPage />} index />
          <Route element={<CvListPage />} path="cvs" />
          <Route
            element={
              <Suspense fallback={PageFallback}>
                <CvEditorPage />
              </Suspense>
            }
            path="cvs/:cvId"
          />
          <Route element={<VersionHistoryPage />} path="cvs/:cvId/versions" />
          <Route element={<SettingsPage />} path="parametres" />
        </Route>
      </Route>

      {/* Dev-only design system */}
      {import.meta.env.DEV ? (
        <Route
          element={
            <Suspense fallback={PageFallback}>
              <DesignSystemPage />
            </Suspense>
          }
          path="/design-system"
        />
      ) : null}

      <Route element={<NotFoundPage />} path="*" />
    </Routes>
  )
}
