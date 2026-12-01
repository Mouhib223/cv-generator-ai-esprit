import { lazy, Suspense } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/app-layout'
import { PublicLayout } from '@/components/public-layout'
import { AuthPage } from '@/pages/auth-page'
import { DashboardPage } from '@/pages/dashboard-page'
import { HomePage } from '@/pages/home-page'

const DesignSystemPage = lazy(async () => {
  const module = await import('@/features/design-system/design-system-page')
  return { default: module.DesignSystemPage }
})

function WorkspacePlaceholder({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-4xl">
      <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Cette section sera disponible dans une prochaine étape.
      </p>
    </section>
  )
}

function NotFoundPage() {
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-4xl content-center px-6">
      <h1 className="font-display text-4xl text-foreground">
        Page introuvable
      </h1>
      <Link
        className="mt-4 text-primary underline-offset-4 hover:underline"
        to="/"
      >
        Retour à l’accueil
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route element={<HomePage />} index />
        <Route element={<AuthPage mode="login" />} path="connexion" />
        <Route element={<AuthPage mode="signup" />} path="inscription" />
      </Route>
      <Route element={<AppLayout />} path="/app">
        <Route element={<DashboardPage />} index />
        <Route element={<WorkspacePlaceholder title="Mes CV" />} path="cvs" />
        <Route
          element={<WorkspacePlaceholder title="Mon profil" />}
          path="profil"
        />
        <Route
          element={<WorkspacePlaceholder title="Paramètres" />}
          path="parametres"
        />
      </Route>
      {import.meta.env.DEV ? (
        <Route
          element={
            <Suspense
              fallback={
                <div className="p-8 text-sm text-muted-foreground">
                  Chargement…
                </div>
              }
            >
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
