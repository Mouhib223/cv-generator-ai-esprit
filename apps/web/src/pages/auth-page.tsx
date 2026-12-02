import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { loginSchema, registerSchema } from '@/lib/cv-schemas'
import type { LoginFormValues, RegisterFormValues } from '@/lib/cv-schemas'
import { useAuth } from '@/providers/auth-provider'

type AuthPageProps = { mode: 'login' | 'signup' }

function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname ??
    '/app'
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null)
    try {
      await login(values.email, values.password)
      navigate(from, { replace: true })
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Identifiants incorrects. Vérifiez votre e-mail et votre mot de passe.',
      )
    }
  }

  return (
    <form
      className="mt-7 grid gap-5"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      {serverError ? (
        <p
          className="rounded-md border border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {serverError}
        </p>
      ) : null}
      <FormField error={errors.email?.message} label="Adresse e-mail" required>
        {(field) => (
          <Input
            autoComplete="email"
            placeholder="nom@exemple.fr"
            type="email"
            {...field}
            {...register('email')}
          />
        )}
      </FormField>
      <FormField error={errors.password?.message} label="Mot de passe" required>
        {(field) => (
          <Input
            autoComplete="current-password"
            placeholder="Votre mot de passe"
            type="password"
            {...field}
            {...register('password')}
          />
        )}
      </FormField>
      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? 'Connexion…' : 'Se connecter'}
      </Button>
    </form>
  )
}

function RegisterForm() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null)
    try {
      await registerUser(values.fullName, values.email, values.password)
      navigate('/app', { replace: true })
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Impossible de créer le compte. Réessayez dans un instant.',
      )
    }
  }

  return (
    <form
      className="mt-7 grid gap-5"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      {serverError ? (
        <p
          className="rounded-md border border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {serverError}
        </p>
      ) : null}
      <FormField error={errors.fullName?.message} label="Nom complet" required>
        {(field) => (
          <Input
            autoComplete="name"
            placeholder="Camille Martin"
            {...field}
            {...register('fullName')}
          />
        )}
      </FormField>
      <FormField error={errors.email?.message} label="Adresse e-mail" required>
        {(field) => (
          <Input
            autoComplete="email"
            placeholder="nom@exemple.fr"
            type="email"
            {...field}
            {...register('email')}
          />
        )}
      </FormField>
      <FormField
        error={errors.password?.message}
        hint="Au moins 8 caractères"
        label="Mot de passe"
        required
      >
        {(field) => (
          <Input
            autoComplete="new-password"
            placeholder="Choisissez un mot de passe"
            type="password"
            {...field}
            {...register('password')}
          />
        )}
      </FormField>
      <FormField
        error={errors.confirmPassword?.message}
        label="Confirmer le mot de passe"
        required
      >
        {(field) => (
          <Input
            autoComplete="new-password"
            placeholder="Répétez votre mot de passe"
            type="password"
            {...field}
            {...register('confirmPassword')}
          />
        )}
      </FormField>
      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? 'Création…' : 'Créer mon compte'}
      </Button>
    </form>
  )
}

export function AuthPage({ mode }: AuthPageProps) {
  const isSignup = mode === 'signup'
  const { isAuthenticated } = useAuth()

  // Already signed in: straight to the workspace.
  if (isAuthenticated) {
    return <Navigate replace to="/app" />
  }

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
      <section
        aria-label={
          isSignup
            ? 'Formulaire de création de compte'
            : 'Formulaire de connexion'
        }
        className="w-full max-w-md justify-self-center rounded-lg border border-border bg-card p-6 shadow-soft sm:p-8"
      >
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
        {isSignup ? <RegisterForm /> : <LoginForm />}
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
