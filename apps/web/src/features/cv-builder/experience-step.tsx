import { zodResolver } from '@hookform/resolvers/zod'
import { GripVertical, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { experienceSchema } from '@/lib/cv-schemas'
import type { ExperienceFormValues } from '@/lib/cv-schemas'
import type { CvExperience } from '@/lib/api/types'

function uuid() {
  return Math.random().toString(36).slice(2)
}

interface ExperienceItemProps {
  experience: CvExperience
  onEdit: (exp: CvExperience) => void
  onRemove: (id: string) => void
}

function ExperienceItem({ experience, onEdit, onRemove }: ExperienceItemProps) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-border bg-card p-4">
      <GripVertical
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 cursor-grab text-muted-foreground"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">
          {experience.role}
        </p>
        <p className="text-xs text-muted-foreground">
          {experience.company}
          {experience.location ? ` · ${experience.location}` : ''}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {experience.startDate} —{' '}
          {experience.current ? 'Présent' : (experience.endDate ?? '')}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          aria-label={`Modifier l'expérience : ${experience.role}`}
          onClick={() => onEdit(experience)}
          size="icon"
          type="button"
          variant="ghost"
        >
          <span className="sr-only">Modifier</span>✏️
        </Button>
        <Button
          aria-label={`Supprimer l'expérience : ${experience.role}`}
          onClick={() => onRemove(experience.id)}
          size="icon"
          type="button"
          variant="ghost"
        >
          <Trash2 aria-hidden="true" className="size-4 text-destructive" />
        </Button>
      </div>
    </div>
  )
}

interface ExperienceFormProps {
  defaultValues?: Partial<ExperienceFormValues>
  onSave: (values: ExperienceFormValues) => void
  onCancel: () => void
}

function ExperienceForm({
  defaultValues,
  onSave,
  onCancel,
}: ExperienceFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues: { current: false, ...defaultValues },
  })

  const isCurrent = watch('current')

  return (
    <form
      aria-label="Formulaire d'expérience"
      className="mt-4 grid gap-4 rounded-md border border-border bg-muted/40 p-4"
      noValidate
      onSubmit={handleSubmit(onSave)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField error={errors.role?.message} label="Poste" required>
          {(f) => (
            <Input
              placeholder="Développeur·euse full-stack"
              {...f}
              {...register('role')}
            />
          )}
        </FormField>
        <FormField error={errors.company?.message} label="Entreprise" required>
          {(f) => (
            <Input placeholder="Acme Corp" {...f} {...register('company')} />
          )}
        </FormField>
        <FormField error={errors.location?.message} label="Lieu">
          {(f) => (
            <Input placeholder="Paris" {...f} {...register('location')} />
          )}
        </FormField>
        <div className="grid gap-2">
          <Label>
            Date de début{' '}
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          </Label>
          <Input
            type="month"
            aria-invalid={Boolean(errors.startDate)}
            {...register('startDate')}
          />
          {errors.startDate ? (
            <p className="text-sm text-destructive" role="alert">
              {errors.startDate.message}
            </p>
          ) : null}
        </div>
        <div className="grid gap-2">
          <Label>Date de fin</Label>
          <Input type="month" disabled={isCurrent} {...register('endDate')} />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            checked={isCurrent}
            id="exp-current"
            onCheckedChange={(checked) => setValue('current', Boolean(checked))}
          />
          <Label htmlFor="exp-current">Poste actuel</Label>
        </div>
      </div>
      <FormField error={errors.description?.message} label="Description">
        {(f) => (
          <Textarea
            className="min-h-28"
            placeholder="Décrivez vos responsabilités et réalisations…"
            {...f}
            {...register('description')}
          />
        )}
      </FormField>
      <div className="flex justify-end gap-3">
        <Button onClick={onCancel} type="button" variant="outline">
          Annuler
        </Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  )
}

interface ExperienceStepProps {
  experiences: CvExperience[]
  onChange: (experiences: CvExperience[]) => void
  onNext: () => void
  onBack: () => void
  isSaving?: boolean
}

export function ExperienceStep({
  experiences,
  onChange,
  onNext,
  onBack,
  isSaving,
}: ExperienceStepProps) {
  const [editing, setEditing] = useState<CvExperience | null>(null)
  const [adding, setAdding] = useState(false)

  const handleAdd = (values: ExperienceFormValues) => {
    onChange([
      ...experiences,
      {
        id: uuid(),
        company: values.company,
        role: values.role,
        location: values.location ?? '',
        startDate: values.startDate,
        ...(values.endDate ? { endDate: values.endDate } : {}),
        current: values.current,
        description: values.description ?? '',
      },
    ])
    setAdding(false)
  }

  const handleEdit = (values: ExperienceFormValues) => {
    if (!editing) return
    onChange(
      experiences.map((e) =>
        e.id === editing.id
          ? {
              ...editing,
              company: values.company,
              role: values.role,
              location: values.location ?? '',
              startDate: values.startDate,
              ...(values.endDate ? { endDate: values.endDate } : {}),
              current: values.current,
              description: values.description ?? '',
            }
          : e,
      ),
    )
    setEditing(null)
  }

  const handleRemove = (id: string) => {
    onChange(experiences.filter((e) => e.id !== id))
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-3">
        {experiences.map((exp) => (
          <ExperienceItem
            experience={exp}
            key={exp.id}
            onEdit={setEditing}
            onRemove={handleRemove}
          />
        ))}
      </div>

      {editing ? (
        <ExperienceForm
          defaultValues={editing}
          onCancel={() => setEditing(null)}
          onSave={handleEdit}
        />
      ) : adding ? (
        <ExperienceForm onCancel={() => setAdding(false)} onSave={handleAdd} />
      ) : (
        <Button
          className="w-full gap-2"
          onClick={() => setAdding(true)}
          type="button"
          variant="outline"
        >
          <Plus aria-hidden="true" className="size-4" />
          Ajouter une expérience
        </Button>
      )}

      <Separator />

      <div className="flex justify-between">
        <Button onClick={onBack} type="button" variant="outline">
          Retour
        </Button>
        <Button disabled={isSaving} onClick={onNext} type="button">
          {isSaving ? 'Sauvegarde…' : 'Continuer'}
        </Button>
      </div>
    </div>
  )
}
