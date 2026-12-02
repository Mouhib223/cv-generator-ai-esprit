import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { FormField } from '@/components/form-field'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { changePasswordSchema, profileSchema } from '@/lib/cv-schemas'
import type {
  ChangePasswordFormValues,
  ProfileFormValues,
} from '@/lib/cv-schemas'
import { useAuth } from '@/providers/auth-provider'
import { useTheme } from '@/providers/theme-provider'
import { apiClient } from '@/lib/api/client'

function ProfileTab() {
  const { user, setUser } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.fullName ?? '', email: user?.email ?? '' },
  })

  const onSubmit = async (values: ProfileFormValues) => {
    setServerError(null)
    try {
      const updated = await apiClient.updateProfile(values)
      setUser(updated)
      toast.success('Profil mis à jour.')
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Impossible de mettre à jour le profil.',
      )
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informations du compte</CardTitle>
        <CardDescription>
          Modifiez votre nom et votre adresse e-mail.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-5"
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
          <FormField
            error={errors.fullName?.message}
            label="Nom complet"
            required
          >
            {(f) => <Input {...f} {...register('fullName')} />}
          </FormField>
          <FormField
            error={errors.email?.message}
            label="Adresse e-mail"
            required
          >
            {(f) => <Input type="email" {...f} {...register('email')} />}
          </FormField>
          <div className="flex justify-end">
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Sauvegarde…' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function PasswordTab() {
  const [serverError, setServerError] = useState<string | null>(null)
  const { logout } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setServerError(null)
    try {
      await apiClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      toast.success('Mot de passe modifié. Reconnectez-vous.')
      reset()
      await logout()
      navigate('/connexion', { replace: true })
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Impossible de modifier le mot de passe.',
      )
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mot de passe</CardTitle>
        <CardDescription>
          Choisissez un mot de passe d'au moins 8 caractères.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-5"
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
          <FormField
            error={errors.currentPassword?.message}
            label="Mot de passe actuel"
            required
          >
            {(f) => (
              <Input
                type="password"
                autoComplete="current-password"
                {...f}
                {...register('currentPassword')}
              />
            )}
          </FormField>
          <FormField
            error={errors.newPassword?.message}
            label="Nouveau mot de passe"
            required
          >
            {(f) => (
              <Input
                type="password"
                autoComplete="new-password"
                {...f}
                {...register('newPassword')}
              />
            )}
          </FormField>
          <FormField
            error={errors.confirmNewPassword?.message}
            label="Confirmer le mot de passe"
            required
          >
            {(f) => (
              <Input
                type="password"
                autoComplete="new-password"
                {...f}
                {...register('confirmNewPassword')}
              />
            )}
          </FormField>
          <div className="flex justify-end">
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Modification…' : 'Modifier le mot de passe'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function PreferencesTab() {
  const { theme, toggleTheme } = useTheme()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Préférences</CardTitle>
        <CardDescription>Thème et options d'affichage.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label className="text-sm font-medium">Thème sombre</Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Activez le thème sombre pour réduire la fatigue visuelle.
            </p>
          </div>
          <Switch
            aria-label="Basculer le thème sombre"
            checked={theme === 'dark'}
            onCheckedChange={toggleTheme}
          />
        </div>
      </CardContent>
    </Card>
  )
}

function DangerZoneTab() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleDelete = async () => {
    try {
      await apiClient.deleteAccount()
      toast.success('Compte supprimé.')
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Impossible de supprimer le compte.',
      )
    }
  }

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="text-destructive">Zone dangereuse</CardTitle>
        <CardDescription>Ces actions sont irréversibles.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Separator />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-foreground">
              Supprimer mon compte
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Tous vos CV, versions et données seront définitivement supprimés.
            </p>
          </div>
          <ConfirmDialog
            confirmLabel="Supprimer définitivement"
            description="Cette action est irréversible. Tous vos CV et données seront supprimés immédiatement."
            onConfirm={() => void handleDelete()}
            title="Supprimer votre compte ?"
            trigger={
              <Button size="sm" variant="destructive">
                Supprimer mon compte
              </Button>
            }
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function SettingsPage() {
  return (
    <>
      <PageHeader
        description="Gérez votre compte et vos préférences."
        title="Paramètres"
      />
      <Tabs defaultValue="profile">
        <TabsList className="mb-6">
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="password">Mot de passe</TabsTrigger>
          <TabsTrigger value="preferences">Préférences</TabsTrigger>
          <TabsTrigger value="danger">Zone dangereuse</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <ProfileTab />
        </TabsContent>
        <TabsContent value="password">
          <PasswordTab />
        </TabsContent>
        <TabsContent value="preferences">
          <PreferencesTab />
        </TabsContent>
        <TabsContent value="danger">
          <DangerZoneTab />
        </TabsContent>
      </Tabs>
    </>
  )
}
