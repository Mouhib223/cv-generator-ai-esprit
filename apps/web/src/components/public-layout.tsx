import { Link, Outlet } from 'react-router-dom'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            className="flex items-center gap-2 font-bold tracking-normal"
            to="/"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">
              S
            </span>
            <span>
              SmartCV <span className="text-primary">AI</span>
            </span>
          </Link>
          <nav
            aria-label="Navigation principale"
            className="flex items-center gap-2 sm:gap-4"
          >
            <Link
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline"
              to="/connexion"
            >
              Connexion
            </Link>
            <ThemeToggle />
            <Button asChild size="sm">
              <Link to="/inscription">Créer mon CV</Link>
            </Button>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
