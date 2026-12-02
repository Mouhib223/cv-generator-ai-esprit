import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { educationSchema } from '@/lib/cv-schemas'
import type { EducationFormValues } from '@/lib/cv-schemas'
import type { CvEducation } from '@/lib/api/types'

function uuid() {
  return Math.random().toString(36).slice(2)
}

function EducationItem({
  edu,
  onRemove,
}: {
  edu: CvEducation
  onRemove: (id: string) => void
}) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-border bg-card p-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{edu.degree}</p>
        <p className="text-xs text-muted-foreground">
          {edu.institution}
          {edu.field ? ` · ${edu.field}` : ''}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {edu.startDate} — {edu.current ? 'Présent' : (edu.endDate ?? '')}
        </p>
      </div>
      <Button
        aria-label={`Supprimer la formation : ${edu.degree}`}
        onClick={() => onRemove(edu.id)}
        size="icon"
        type="button"
        variant="ghost"
      >
        <Trash2 aria-hidden="true" className="size-4 text-destructive" />
      </Button>
    </div>
  )
}

function EducationForm({
  onSave,
  onCancel,
}: {
  onSave: (v: EducationFormValues) => void
  onCancel: () => void
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EducationFormValues>({
    resolver: zodResolver(educationSchema),
    defaultValues: { current: false },
  })

  const isCurrent = watch('current')

  return (
    <form
      className="mt-4 grid gap-4 rounded-md border border-border bg-muted/40 p-4"
      noValidate
      onSubmit={handleSubmit(onSave)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          error={errors.institution?.message}
          label="Établissement"
          required
        >
          {(f) => (
            <Input
              placeholder="Université Paris-Saclay"
              {...f}
              {...register('institution')}
            />
          )}
        </FormField>
        <FormField error={errors.degree?.message} label="Diplôme" required>
          {(f) => (
            <Input
              placeholder="Master Informatique"
              {...f}
              {...register('degree')}
            />
          )}
        </FormField>
        <FormField
          error={errors.field?.message}
          label="Spécialité / Domaine"
          className="sm:col-span-2"
        >
          {(f) => (
            <Input
              placeholder="Intelligence artificielle"
              {...f}
              {...register('field')}
            />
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
            id="edu-current"
            onCheckedChange={(c) => setValue('current', Boolean(c))}
          />
          <Label htmlFor="edu-current">En cours</Label>
        </div>
      </div>
      <FormField error={errors.description?.message} label="Description">
        {(f) => (
          <Textarea
            className="min-h-20"
            placeholder="Projets, mentions, activités…"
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

interface EducationStepProps {
  educations: CvEducation[]
  onChange: (educations: CvEducation[]) => void
  onNext: () => void
  onBack: () => void
  isSaving?: boolean
}

export function EducationStep({
  educations,
  onChange,
  onNext,
  onBack,
  isSaving,
}: EducationStepProps) {
  const [adding, setAdding] = useState(false)

  const handleAdd = (values: EducationFormValues) => {
    onChange([
      ...educations,
      {
        id: uuid(),
        institution: values.institution,
        degree: values.degree,
        field: values.field ?? '',
        startDate: values.startDate,
        ...(values.endDate ? { endDate: values.endDate } : {}),
        current: values.current,
        ...(values.description ? { description: values.description } : {}),
      },
    ])
    setAdding(false)
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-3">
        {educations.map((edu) => (
          <EducationItem
            edu={edu}
            key={edu.id}
            onRemove={(id) => onChange(educations.filter((e) => e.id !== id))}
          />
        ))}
      </div>

      {adding ? (
        <EducationForm onCancel={() => setAdding(false)} onSave={handleAdd} />
      ) : (
        <Button
          className="w-full gap-2"
          onClick={() => setAdding(true)}
          type="button"
          variant="outline"
        >
          <Plus aria-hidden="true" className="size-4" />
          Ajouter une formation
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
