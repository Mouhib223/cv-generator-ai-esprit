import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { skillSchema } from '@/lib/cv-schemas'
import type { SkillFormValues } from '@/lib/cv-schemas'
import type { CvSkill } from '@/lib/api/types'

function uuid() {
  return Math.random().toString(36).slice(2)
}

const LEVEL_LABELS: Record<string, string> = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
  expert: 'Expert',
}

const CATEGORY_LABELS: Record<string, string> = {
  technical: 'Technique',
  soft: 'Comportemental',
  language: 'Langue',
  tool: 'Outil',
  other: 'Autre',
}

interface SkillStepProps {
  skills: CvSkill[]
  onChange: (skills: CvSkill[]) => void
  onNext: () => void
  onBack: () => void
  isSaving?: boolean
}

export function SkillsStep({
  skills,
  onChange,
  onNext,
  onBack,
  isSaving,
}: SkillStepProps) {
  const [adding, setAdding] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SkillFormValues>({
    resolver: zodResolver(skillSchema),
    defaultValues: { level: 'intermediate', category: 'technical' },
  })

  const level = watch('level')
  const category = watch('category')

  const handleAdd = (values: SkillFormValues) => {
    onChange([...skills, { ...values, id: uuid() }])
    reset({ level: 'intermediate', category: 'technical' })
    setAdding(false)
  }

  return (
    <div className="grid gap-5">
      {/* Skill list by category */}
      {Object.entries(CATEGORY_LABELS).map(([cat, catLabel]) => {
        const catSkills = skills.filter((s) => s.category === cat)
        if (catSkills.length === 0) return null
        return (
          <div key={cat}>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
              {catLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {catSkills.map((skill) => (
                <span
                  className="flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs"
                  key={skill.id}
                >
                  {skill.name}
                  <span className="text-muted-foreground">
                    · {LEVEL_LABELS[skill.level]}
                  </span>
                  <button
                    aria-label={`Supprimer la compétence ${skill.name}`}
                    className="ml-1 rounded-full p-0.5 text-muted-foreground hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
                    onClick={() =>
                      onChange(skills.filter((s) => s.id !== skill.id))
                    }
                    type="button"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )
      })}

      {skills.length === 0 && !adding && (
        <p className="text-sm text-muted-foreground">
          Aucune compétence ajoutée.
        </p>
      )}

      {adding ? (
        <form
          className="grid gap-4 rounded-md border border-border bg-muted/40 p-4"
          noValidate
          onSubmit={handleSubmit(handleAdd)}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              error={errors.name?.message}
              label="Compétence"
              required
              className="sm:col-span-1"
            >
              {(f) => (
                <Input placeholder="React" {...f} {...register('name')} />
              )}
            </FormField>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Niveau</label>
              <Select
                value={level}
                onValueChange={(v) =>
                  setValue('level', v as SkillFormValues['level'])
                }
              >
                <SelectTrigger aria-invalid={Boolean(errors.level)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(LEVEL_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Catégorie</label>
              <Select
                value={category}
                onValueChange={(v) =>
                  setValue('category', v as SkillFormValues['category'])
                }
              >
                <SelectTrigger aria-invalid={Boolean(errors.category)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              onClick={() => setAdding(false)}
              type="button"
              variant="outline"
            >
              Annuler
            </Button>
            <Button type="submit">Ajouter</Button>
          </div>
        </form>
      ) : (
        <Button
          className="w-full gap-2"
          onClick={() => setAdding(true)}
          type="button"
          variant="outline"
        >
          <Plus aria-hidden="true" className="size-4" />
          Ajouter une compétence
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
