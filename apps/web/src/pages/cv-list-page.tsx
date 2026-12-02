import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Search, SortAsc } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { CvCard } from '@/features/cvs/cv-card'
import { useCreateCv, useCvList } from '@/features/cvs/use-cvs'
import { createCvSchema } from '@/lib/cv-schemas'
import type { CreateCvFormValues } from '@/lib/cv-schemas'

type SortKey = 'updatedAt' | 'createdAt' | 'title'

function CreateCvDialog({ onClose }: { onClose: () => void }) {
  const createCv = useCreateCv()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateCvFormValues>({
    resolver: zodResolver(createCvSchema),
    defaultValues: { template: 'classic' },
  })

  const template = watch('template')

  const onSubmit = async (values: CreateCvFormValues) => {
    await createCv.mutateAsync(values)
    reset()
    onClose()
  }

  return (
    <form
      className="mt-4 grid gap-5"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="grid gap-2">
        <Label htmlFor="cv-title">
          Titre du CV{' '}
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        </Label>
        <Input
          aria-invalid={Boolean(errors.title)}
          id="cv-title"
          placeholder="Mon CV principal"
          {...register('title')}
        />
        {errors.title ? (
          <p className="text-sm text-destructive" role="alert">
            {errors.title.message}
          </p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="cv-template">Template</Label>
        <Select
          onValueChange={(v) =>
            setValue('template', v as CreateCvFormValues['template'])
          }
          value={template}
        >
          <SelectTrigger id="cv-template">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="classic">Classique</SelectItem>
            <SelectItem value="modern">Moderne</SelectItem>
            <SelectItem value="minimal">Minimal</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-3">
        <Button onClick={onClose} type="button" variant="outline">
          Annuler
        </Button>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Création…' : 'Créer le CV'}
        </Button>
      </div>
    </form>
  )
}

export function CvListPage() {
  const { data: cvs, isLoading, isError, error, refetch } = useCvList()
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt')
  const [dialogOpen, setDialogOpen] = useState(false)

  const filtered = useMemo(() => {
    if (!cvs) return []
    const q = search.toLowerCase()
    const list = q
      ? cvs.filter((cv) => cv.title.toLowerCase().includes(q))
      : cvs
    return [...list].sort((a, b) => {
      if (sortKey === 'title') return a.title.localeCompare(b.title, 'fr')
      return new Date(b[sortKey]).getTime() - new Date(a[sortKey]).getTime()
    })
  }, [cvs, search, sortKey])

  return (
    <>
      <PageHeader
        actions={
          <Dialog onOpenChange={setDialogOpen} open={dialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus aria-hidden="true" className="size-4" />
                Nouveau CV
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un nouveau CV</DialogTitle>
                <DialogDescription>
                  Donnez un titre à votre CV et choisissez un template de
                  départ.
                </DialogDescription>
              </DialogHeader>
              <CreateCvDialog onClose={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        }
        description="Gérez l'ensemble de vos documents."
        title="Mes CV"
      />

      {/* Search and sort toolbar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Rechercher un CV"
            className="pl-9"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher…"
            value={search}
          />
        </div>
        <div className="flex items-center gap-2">
          <SortAsc
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <Select
            onValueChange={(v) => setSortKey(v as SortKey)}
            value={sortKey}
          >
            <SelectTrigger aria-label="Trier par" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updatedAt">Dernière modification</SelectItem>
              <SelectItem value="createdAt">Date de création</SelectItem>
              <SelectItem value="title">Titre (A → Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
          aria-label="Chargement des CV"
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton className="h-44 rounded-lg" key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          description={error?.message ?? 'Impossible de charger vos CV.'}
          onRetry={() => void refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus aria-hidden="true" className="mr-2 size-4" />
              Créer mon premier CV
            </Button>
          }
          description={
            search
              ? `Aucun CV ne correspond à "${search}".`
              : 'Créez votre premier CV pour commencer.'
          }
          title={search ? 'Aucun résultat' : 'Aucun CV pour le moment'}
        />
      ) : (
        <section aria-label={`${filtered.length} CV`}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cv) => (
              <CvCard cv={cv} key={cv.id} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
