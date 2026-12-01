import { zodResolver } from '@hookform/resolvers/zod'
import {
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  FileText,
  LoaderCircle,
  Palette,
  Plus,
  Sun,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { FormField } from '@/components/form-field'
import { ThemeToggle } from '@/components/theme-toggle'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

const profileSchema = z.object({
  email: z.email('Saisissez une adresse e-mail valide.'),
})

type ProfileValues = z.infer<typeof profileSchema>

const palette = [
  { label: 'Primaire', token: '--primary' },
  { label: 'Neutre', token: '--muted' },
  { label: 'Succès', token: '--success' },
  { label: 'Avertissement', token: '--warning' },
  { label: 'Danger', token: '--destructive' },
]

function ShowcaseSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section
      className="border-t border-border py-9"
      aria-labelledby={title.replaceAll(' ', '-')}
    >
      <h2
        className="mb-6 text-xl font-semibold text-foreground"
        id={title.replaceAll(' ', '-')}
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

function FormDemo() {
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { email: '' },
  })

  return (
    <form
      className="grid max-w-md gap-4"
      onSubmit={form.handleSubmit(() => toast.success('Adresse validée.'))}
    >
      <FormField
        error={form.formState.errors.email?.message}
        hint="Un exemple de validation React Hook Form + Zod."
        label="Adresse e-mail"
        required
      >
        {(fieldProps) => (
          <Input
            autoComplete="email"
            placeholder="nom@exemple.fr"
            {...fieldProps}
            {...form.register('email')}
          />
        )}
      </FormField>
      <Button className="w-fit" type="submit">
        Valider le champ
      </Button>
    </form>
  )
}

export function DesignSystemPage() {
  const [checked, setChecked] = useState(true)
  const [enabled, setEnabled] = useState(true)
  const [progress, setProgress] = useState(68)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div>
            <Link className="text-sm font-bold text-primary" to="/">
              SmartCV AI
            </Link>
            <span className="mx-2 text-muted-foreground">/</span>
            <span className="text-sm text-muted-foreground">
              Système de design
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  aria-label="Aide sur le système de design"
                  size="icon"
                  variant="ghost"
                >
                  <CircleHelp aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Documentation vivante des composants
              </TooltipContent>
            </Tooltip>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <div className="mb-10 flex flex-col gap-6 border-b border-border pb-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary">
              <Palette aria-hidden="true" className="size-4" />
              Bibliothèque d’interface
            </div>
            <h1 className="font-display text-5xl leading-tight text-foreground">
              Système de design
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              Tokens, composants accessibles et états utilisés par SmartCV AI.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Route de développement
          </p>
        </div>

        <ShowcaseSection title="Couleurs et tokens">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {palette.map(({ label, token }) => (
              <div
                className="flex items-center gap-3 border-b border-border py-3"
                key={token}
              >
                <span
                  aria-hidden="true"
                  className="size-9 rounded-md border border-border"
                  style={{ backgroundColor: `var(${token})` }}
                />
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <code className="text-xs text-muted-foreground">{token}</code>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                Manrope · interface
              </p>
              <p className="text-2xl font-semibold">
                Les détails font la différence.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Lisible, sobre et conçue pour les tâches fréquentes.
              </p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                DM Serif Display · titres
              </p>
              <p className="font-display text-4xl">
                Un parcours qui se distingue.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Polices servies depuis le bundle, sans requête tierce.
              </p>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="rounded-sm border border-border px-3 py-2 text-xs">
              Rayon compact
            </span>
            <span className="rounded-md border border-border px-3 py-2 text-xs">
              Rayon standard
            </span>
            <span className="rounded-lg border border-border px-3 py-2 text-xs">
              Rayon large
            </span>
            <span className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-soft">
              Ombre douce
            </span>
          </div>
        </ShowcaseSection>

        <ShowcaseSection title="Boutons et badges">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Action principale</Button>
            <Button variant="secondary">Secondaire</Button>
            <Button variant="outline">Contour</Button>
            <Button variant="ghost">Discret</Button>
            <Button variant="destructive">Supprimer</Button>
            <Button disabled>Indisponible</Button>
            <Button size="icon" variant="outline" aria-label="Télécharger">
              <Download aria-hidden="true" />
            </Button>
            <Button size="icon" variant="ghost" aria-label="Ajouter">
              <Plus aria-hidden="true" />
            </Button>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge>En cours</Badge>
            <Badge variant="secondary">Brouillon</Badge>
            <Badge variant="outline">Modifié</Badge>
            <Badge variant="destructive">Erreur</Badge>
          </div>
        </ShowcaseSection>

        <ShowcaseSection title="Champs et sélection">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="demo-name">Nom complet</Label>
              <Input id="demo-name" placeholder="Camille Martin" />
              <p className="text-sm text-muted-foreground">
                Texte secondaire sous un champ.
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="demo-disabled">Champ désactivé</Label>
              <Input disabled id="demo-disabled" value="Non modifiable" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="demo-description">Présentation</Label>
              <Textarea
                id="demo-description"
                placeholder="Présentez votre expérience en quelques lignes…"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="demo-select">Modèle de CV</Label>
              <Select defaultValue="clair">
                <SelectTrigger id="demo-select">
                  <SelectValue placeholder="Choisir un modèle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="clair">Clair</SelectItem>
                  <SelectItem value="structure">Structuré</SelectItem>
                  <SelectItem value="editorial">Éditorial</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-8">
            <label
              className="flex items-center gap-3 text-sm"
              htmlFor="demo-checkbox"
            >
              <Checkbox
                checked={checked}
                id="demo-checkbox"
                onCheckedChange={(value) => setChecked(value === true)}
              />
              Inclure les coordonnées
            </label>
            <div className="flex items-center gap-3">
              <Switch
                checked={enabled}
                id="demo-switch"
                onCheckedChange={setEnabled}
              />
              <Label htmlFor="demo-switch">Suggestions assistées</Label>
            </div>
          </div>
        </ShowcaseSection>

        <ShowcaseSection title="Formulaire RHF + Zod">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Champ contrôlé</CardTitle>
              <CardDescription>
                Le formulaire montre les états de validation et de succès.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormDemo />
            </CardContent>
          </Card>
        </ShowcaseSection>

        <ShowcaseSection title="Cartes, onglets et progression">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Profil professionnel</CardTitle>
                <CardDescription>
                  Résumé des informations du CV sélectionné.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>CM</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">Camille Martin</p>
                    <p className="text-xs text-muted-foreground">
                      Cheffe de projet numérique
                    </p>
                  </div>
                </div>
                <Separator className="my-5" />
                <div className="flex items-center justify-between text-sm">
                  <span>Complétude</span>
                  <span className="font-semibold">{progress}%</span>
                </div>
                <Progress className="mt-3" value={progress} />
                <div className="mt-4 flex gap-2">
                  <Button
                    onClick={() =>
                      setProgress((value) => Math.min(value + 8, 100))
                    }
                    size="sm"
                    variant="outline"
                  >
                    Ajouter 8%
                  </Button>
                  <Button
                    onClick={() => setProgress(68)}
                    size="sm"
                    variant="ghost"
                  >
                    Réinitialiser
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Tabs className="w-full" defaultValue="experience">
              <TabsList>
                <TabsTrigger value="experience">Expérience</TabsTrigger>
                <TabsTrigger value="formation">Formation</TabsTrigger>
                <TabsTrigger value="competences">Compétences</TabsTrigger>
              </TabsList>
              <TabsContent className="pt-4" value="experience">
                <Card>
                  <CardHeader>
                    <CardTitle>Expérience professionnelle</CardTitle>
                    <CardDescription>
                      Un panneau d’onglet avec contenu cadré.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Ajoutez vos expériences avec un intitulé, une organisation
                    et des dates.
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent className="pt-4" value="formation">
                <Card>
                  <CardHeader>
                    <CardTitle>Formation</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Présentez les formations pertinentes pour le poste visé.
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent className="pt-4" value="competences">
                <Card>
                  <CardHeader>
                    <CardTitle>Compétences</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Organisez les compétences techniques et transversales.
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </ShowcaseSection>

        <ShowcaseSection title="Dialogues, menus et aide">
          <div className="flex flex-wrap items-center gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Ouvrir un dialogue</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Modifier le titre</DialogTitle>
                  <DialogDescription>
                    Cette fenêtre garde le focus et se ferme avec Échap.
                  </DialogDescription>
                </DialogHeader>
                <Input
                  aria-label="Titre du CV"
                  defaultValue="Mon CV professionnel"
                />
                <Button onClick={() => toast.success('Titre enregistré.')}>
                  Enregistrer
                </Button>
              </DialogContent>
            </Dialog>
            <ConfirmDialog
              description="Cette action est irréversible."
              onConfirm={() => toast.success('Action confirmée.')}
              title="Supprimer ce CV ?"
              trigger={
                <Button variant="destructive">Confirmer une action</Button>
              }
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Options <ChevronDown aria-hidden="true" className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Document</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Renommer</DropdownMenuItem>
                <DropdownMenuItem>Dupliquer</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Ouvrir un panneau</Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Détails du CV</SheetTitle>
                </SheetHeader>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Le panneau latéral convient aux tâches courtes et à la
                  navigation sur mobile.
                </p>
              </SheetContent>
            </Sheet>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button aria-label="Détail" size="icon" variant="ghost">
                  <CircleHelp aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Un conseil contextuel accessible</TooltipContent>
            </Tooltip>
            <Button
              onClick={() =>
                toast.success('Vos modifications sont enregistrées.')
              }
              variant="secondary"
            >
              <Check aria-hidden="true" />
              Notification de succès
            </Button>
          </div>
        </ShowcaseSection>

        <ShowcaseSection title="États et retours">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="border-b border-border">
              <EmptyState
                action={
                  <Button>
                    <FileText aria-hidden="true" />
                    Créer un CV
                  </Button>
                }
                description="Les nouveaux documents apparaîtront dans cet espace."
                title="Aucun document"
              />
            </div>
            <div className="space-y-7">
              <LoadingState label="Chargement des CV" rows={2} />
              <ErrorState
                description="La liste des CV n’a pas pu être chargée."
                onRetry={() => toast.info('Nouvelle tentative demandée.')}
              />
              <div
                className="flex items-start gap-3 border border-primary/30 bg-secondary/60 p-4 text-sm"
                role="status"
              >
                <LoaderCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 animate-spin text-primary"
                />
                <div>
                  <p className="font-semibold text-foreground">
                    Enregistrement en cours
                  </p>
                  <p className="mt-1 leading-5 text-muted-foreground">
                    Vos modifications seront conservées dès la fin de la
                    synchronisation.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
                <Button
                  onClick={() => toast.warning('Votre session expire bientôt.')}
                  size="sm"
                  variant="outline"
                >
                  <Sun aria-hidden="true" />
                  Alerte
                </Button>
              </div>
            </div>
          </div>
        </ShowcaseSection>
      </main>
    </div>
  )
}
