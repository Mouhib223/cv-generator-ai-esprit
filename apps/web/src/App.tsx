import { Link, Route, Routes } from 'react-router-dom'

function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-20">
      <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-emerald-700">
        Votre parcours, mieux présenté
      </p>
      <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-slate-950 sm:text-6xl">
        Créez un CV qui vous ressemble.
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
        SmartCV AI vous aide à structurer votre expérience et à préparer un CV
        professionnel, clair et fidèle à votre parcours.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link
          className="inline-flex min-h-11 items-center rounded-md bg-emerald-700 px-5 font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          to="/app"
        >
          Accéder à mon espace
        </Link>
        <Link
          className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-5 font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          to="/app"
        >
          Découvrir SmartCV
        </Link>
      </div>
    </main>
  )
}

function WorkspacePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
        Espace personnel
      </p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-950">Mes CV</h1>
      <p className="mt-3 max-w-xl leading-7 text-slate-600">
        Votre espace de création de CV sera disponible ici.
      </p>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16">
      <h1 className="text-3xl font-semibold text-slate-950">
        Page introuvable
      </h1>
      <Link className="mt-4 text-emerald-800 underline" to="/">
        Retour à l’accueil
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <Link
            className="text-lg font-bold tracking-tight text-slate-950"
            to="/"
          >
            SmartCV <span className="text-emerald-700">AI</span>
          </Link>
          <nav
            aria-label="Navigation principale"
            className="flex items-center gap-6 text-sm"
          >
            <Link
              className="text-slate-600 transition-colors hover:text-slate-950"
              to="/"
            >
              Accueil
            </Link>
            <Link
              className="text-slate-600 transition-colors hover:text-slate-950"
              to="/app"
            >
              Mon espace
            </Link>
          </nav>
        </div>
      </header>
      <Routes>
        <Route element={<HomePage />} path="/" />
        <Route element={<WorkspacePage />} path="/app" />
        <Route element={<NotFoundPage />} path="*" />
      </Routes>
      <footer className="border-t border-slate-200">
        <div className="mx-auto w-full max-w-5xl px-6 py-5 text-sm text-slate-500">
          SmartCV AI · ESPRIT 2026/2027
        </div>
      </footer>
    </div>
  )
}
