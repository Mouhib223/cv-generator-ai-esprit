import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-2xl content-center px-6 text-center">
      <p className="font-display text-8xl text-primary">404</p>
      <h1 className="mt-4 font-display text-3xl text-foreground">
        Page introuvable
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild variant="outline">
          <Link to="/app">Mes CV</Link>
        </Button>
        <Button asChild>
          <Link to="/">Retour à l'accueil</Link>
        </Button>
      </div>
    </main>
  )
}
