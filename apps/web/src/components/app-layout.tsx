import { useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronDown,
  FileText,
  LayoutDashboard,
  Menu,
  Settings2,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ThemeToggle } from '@/components/theme-toggle'
import { Container } from '@/components/container'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

const navigation = [
  { to: '/app', label: 'Vue d’ensemble', icon: LayoutDashboard, end: true },
  { to: '/app/cvs', label: 'Mes CV', icon: FileText },
  { to: '/app/profil', label: 'Mon profil', icon: BriefcaseBusiness },
  { to: '/app/parametres', label: 'Paramètres', icon: Settings2 },
]

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Navigation de l’espace" className="grid gap-1 px-3">
      {navigation.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          className={({ isActive }) =>
            `flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`
          }
          end={end}
          key={to}
          onClick={onNavigate}
          to={to}
        >
          <Icon aria-hidden="true" className="size-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <Link
        className="flex h-16 items-center gap-2 px-6 font-bold tracking-normal"
        onClick={onNavigate}
        to="/"
      >
        <span className="grid size-8 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">
          S
        </span>
        <span>
          SmartCV <span className="text-primary">AI</span>
        </span>
      </Link>
      <Separator />
      <p className="px-6 pb-3 pt-6 text-xs font-semibold uppercase text-muted-foreground">
        Espace de travail
      </p>
      <NavigationLinks onNavigate={onNavigate} />
      <div className="mt-auto p-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>Votre progression</span>
            <span className="text-primary">0%</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-0 bg-primary" />
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Complétez votre profil pour commencer.
          </p>
        </div>
      </div>
    </>
  )
}

export function Breadcrumbs({ children }: { children: ReactNode }) {
  return (
    <nav
      aria-label="Fil d’Ariane"
      className="flex items-center gap-2 text-sm text-muted-foreground"
    >
      <Link
        className="sr-only transition-colors hover:text-foreground sm:not-sr-only"
        to="/app"
      >
        Espace de travail
      </Link>
      <span aria-hidden="true" className="hidden sm:inline">
        /
      </span>
      <span
        aria-current="page"
        className="max-w-[9rem] truncate text-foreground sm:max-w-none"
      >
        {children}
      </span>
    </nav>
  )
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const currentPage =
    navigation.find(({ to, end }) =>
      end ? location.pathname === to : location.pathname.startsWith(to),
    )?.label ?? 'Espace de travail'

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-card lg:flex">
        <SidebarContent />
      </aside>
      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <Sheet onOpenChange={setMobileOpen} open={mobileOpen}>
              <SheetTrigger asChild>
                <Button
                  aria-label="Ouvrir la navigation"
                  className="lg:hidden"
                  size="icon"
                  variant="ghost"
                >
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent
                className="flex w-[min(85vw,300px)] flex-col p-0"
                side="left"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigation principale</SheetTitle>
                </SheetHeader>
                <SidebarContent onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
            <Breadcrumbs>{currentPage}</Breadcrumbs>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label="Ouvrir le menu utilisateur"
                  className="gap-2 pl-2"
                  variant="ghost"
                >
                  <Avatar className="size-8">
                    <AvatarFallback>SM</AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm sm:inline">Mon compte</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="hidden size-4 sm:inline"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Compte SmartCV</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/app/profil">Mon profil</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/app/parametres">Paramètres</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/">
                    Quitter l’espace{' '}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="ml-auto size-4"
                    />
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 py-8 sm:py-10">
          <Container>
            <Outlet />
          </Container>
        </main>
        <footer className="border-t border-border px-5 py-4 text-xs text-muted-foreground sm:px-8">
          SmartCV AI <span aria-hidden="true">·</span> ESPRIT 2026/2027
        </footer>
      </div>
    </div>
  )
}
