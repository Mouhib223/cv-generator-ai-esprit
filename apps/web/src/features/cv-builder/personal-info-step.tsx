import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { personalInfoSchema } from '@/lib/cv-schemas'
import type { PersonalInfoFormValues } from '@/lib/cv-schemas'
import type { CvPersonalInfo } from '@/lib/api/types'

interface PersonalInfoStepProps {
  defaultValues?: Partial<CvPersonalInfo>
  onNext: (values: PersonalInfoFormValues) => void
  isSaving?: boolean
}

export function PersonalInfoStep({
  defaultValues,
  onNext,
  isSaving,
}: PersonalInfoStepProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      address: '',
      linkedin: '',
      github: '',
      website: '',
      ...defaultValues,
    },
  })

  useEffect(() => {
    if (defaultValues)
      reset({
        fullName: '',
        jobTitle: '',
        email: '',
        phone: '',
        address: '',
        linkedin: '',
        github: '',
        website: '',
        ...defaultValues,
      })
  }, [defaultValues, reset])

  return (
    <form
      aria-label="Informations personnelles"
      className="grid gap-5"
      noValidate
      onSubmit={handleSubmit(onNext)}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          error={errors.fullName?.message}
          label="Nom complet"
          required
        >
          {(field) => (
            <Input
              placeholder="Camille Martin"
              {...field}
              {...register('fullName')}
            />
          )}
        </FormField>
        <FormField
          error={errors.jobTitle?.message}
          label="Titre professionnel"
          required
        >
          {(field) => (
            <Input
              placeholder="Développeur·euse full-stack"
              {...field}
              {...register('jobTitle')}
            />
          )}
        </FormField>
        <FormField
          error={errors.email?.message}
          label="Adresse e-mail"
          required
        >
          {(field) => (
            <Input
              type="email"
              placeholder="nom@exemple.fr"
              {...field}
              {...register('email')}
            />
          )}
        </FormField>
        <FormField error={errors.phone?.message} label="Téléphone">
          {(field) => (
            <Input
              type="tel"
              placeholder="+33 6 12 34 56 78"
              {...field}
              {...register('phone')}
            />
          )}
        </FormField>
        <FormField
          error={errors.address?.message}
          label="Ville / Adresse"
          className="sm:col-span-2"
        >
          {(field) => (
            <Input
              placeholder="Paris, France"
              {...field}
              {...register('address')}
            />
          )}
        </FormField>
        <FormField error={errors.linkedin?.message} label="LinkedIn">
          {(field) => (
            <Input
              placeholder="https://linkedin.com/in/…"
              {...field}
              {...register('linkedin')}
            />
          )}
        </FormField>
        <FormField error={errors.github?.message} label="GitHub">
          {(field) => (
            <Input
              placeholder="https://github.com/…"
              {...field}
              {...register('github')}
            />
          )}
        </FormField>
        <FormField
          error={errors.website?.message}
          label="Site web"
          className="sm:col-span-2"
        >
          {(field) => (
            <Input
              placeholder="https://…"
              {...field}
              {...register('website')}
            />
          )}
        </FormField>
      </div>
      <div className="flex justify-end">
        <Button disabled={isSaving} type="submit">
          {isSaving ? 'Sauvegarde…' : 'Continuer'}
        </Button>
      </div>
    </form>
  )
}
