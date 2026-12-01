import { Link } from 'react-router-dom'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type AuthPageProps = { mode: 'login' | 'signup' }

export function AuthPage({ mode }: AuthPageProps) {
  const isSignup = mode === 'signup'

  return (
    <main className="mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_.8fr] lg:gap-20">
      <div className="max-w-xl">
        <p className="text-sm font-semibold uppercase text-primary">
          SmartCV AI
        </p>
        <h1 className="mt-4 font-display text-5xl leading-tight text-foreground">
          {isSignup ? 'Commencez par votre parcours.' : 'Ravi de vous revoir.'}
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          {isSignup
            ? 'Créez un espace pour organiser vos informations professionnelles.'
            : 'Retrouvez vos CV et continuez là où vous en étiez.'}
        </p>
      </div>
      <section className="w-full max-w-md justify-self-center rounded-lg border border-border bg-card p-6 shadow-soft sm:p-8">
        <div>
          <h2 className="text-xl font-semibold text-card-foreground">
            {isSignup ? 'Créer un compte' : 'Connexion'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isSignup
              ? 'Quelques informations pour commencer.'
              : 'Entrez vos identifiants pour continuer.'}
          </p>
        </div>
        <form
          className="mt-7 grid gap-5"
          onSubmit={(event) => event.preventDefault()}
        >
          {isSignup ? (
            <FormField label="Nom complet" required>
              {(field) => (
                <Input
                  autoComplete="name"
                  placeholder="Camille Martin"
                  {...field}
                />
              )}
            </FormField>
          ) : null}
          <FormField label="Adresse e-mail" required>
            {(field) => (
              <Input
                autoComplete="email"
                placeholder="nom@exemple.fr"
                type="email"
                {...field}
              />
            )}
          </FormField>
          <FormField label="Mot de passe" required>
            {(field) => (
              <Input
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder="Au moins 8 caractères"
                type="password"
                {...field}
              />
            )}
          </FormField>
          <Button className="w-full" type="submit">
            {isSignup ? 'Créer mon compte' : 'Se connecter'}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isSignup ? 'Vous avez déjà un compte ? ' : 'Pas encore de compte ? '}
          <Link
            className="font-semibold text-primary underline-offset-4 hover:underline"
            to={isSignup ? '/connexion' : '/inscription'}
          >
            {isSignup ? 'Se connecter' : 'Créer un compte'}
          </Link>
        </p>
      </section>
    </main>
  )
}
