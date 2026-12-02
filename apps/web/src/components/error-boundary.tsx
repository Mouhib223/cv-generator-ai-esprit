/**
 * GlobalErrorBoundary — catches unhandled React render errors and shows a
 * friendly recovery UI instead of a blank screen.
 */

import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class GlobalErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error: unknown): State {
    const message =
      error instanceof Error
        ? error.message
        : 'Une erreur inconnue est survenue.'
    return { hasError: true, message }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    // Log only the technical context — never CV content or user data
    console.error(
      '[ErrorBoundary]',
      error.name,
      info.componentStack?.slice(0, 500),
    )
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' })
  }

  override render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto grid min-h-screen max-w-2xl content-center px-6 text-center">
          <span className="text-5xl" role="img" aria-label="Erreur">
            ⚠️
          </span>
          <h1 className="mt-6 font-display text-3xl text-foreground">
            Quelque chose s'est mal passé.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Une erreur inattendue s'est produite. Vous pouvez recharger la page
            ou revenir à l'accueil.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button onClick={this.handleReset} variant="outline">
              Réessayer
            </Button>
            <Button asChild>
              <a href="/">Retour à l'accueil</a>
            </Button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
