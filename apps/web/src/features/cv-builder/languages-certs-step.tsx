import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { certificationSchema, languageSchema } from '@/lib/cv-schemas'
import type {
  CertificationFormValues,
  LanguageFormValues,
} from '@/lib/cv-schemas'
import type { CvCertification, CvLanguage } from '@/lib/api/types'

function uuid() {
  return Math.random().toString(36).slice(2)
}

function LanguageForm({
  onSave,
  onCancel,
}: {
  onSave: (v: LanguageFormValues) => void
  onCancel: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LanguageFormValues>({ resolver: zodResolver(languageSchema) })
  return (
    <form
      className="mt-3 grid gap-4 rounded-md border border-border bg-muted/40 p-4"
      noValidate
      onSubmit={handleSubmit(onSave)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField error={errors.name?.message} label="Langue" required>
          {(f) => <Input placeholder="Anglais" {...f} {...register('name')} />}
        </FormField>
        <FormField error={errors.level?.message} label="Niveau" required>
          {(f) => (
            <Input placeholder="C1 · Courant" {...f} {...register('level')} />
          )}
        </FormField>
      </div>
      <div className="flex justify-end gap-3">
        <Button onClick={onCancel} type="button" variant="outline">
          Annuler
        </Button>
        <Button type="submit">Ajouter</Button>
      </div>
    </form>
  )
}

function CertificationForm({
  onSave,
  onCancel,
}: {
  onSave: (v: CertificationFormValues) => void
  onCancel: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CertificationFormValues>({
    resolver: zodResolver(certificationSchema),
  })
  return (
    <form
      className="mt-3 grid gap-4 rounded-md border border-border bg-muted/40 p-4"
      noValidate
      onSubmit={handleSubmit(onSave)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField error={errors.name?.message} label="Certification" required>
          {(f) => (
            <Input
              placeholder="AWS Certified Solutions Architect"
              {...f}
              {...register('name')}
            />
          )}
        </FormField>
        <FormField error={errors.issuer?.message} label="Organisme" required>
          {(f) => (
            <Input
              placeholder="Amazon Web Services"
              {...f}
              {...register('issuer')}
            />
          )}
        </FormField>
        <FormField error={errors.date?.message} label="Date" required>
          {(f) => <Input type="month" {...f} {...register('date')} />}
        </FormField>
        <FormField error={errors.url?.message} label="URL de vérification">
          {(f) => <Input placeholder="https://…" {...f} {...register('url')} />}
        </FormField>
      </div>
      <div className="flex justify-end gap-3">
        <Button onClick={onCancel} type="button" variant="outline">
          Annuler
        </Button>
        <Button type="submit">Ajouter</Button>
      </div>
    </form>
  )
}

interface LanguagesCertsStepProps {
  languages: CvLanguage[]
  certifications: CvCertification[]
  onLanguagesChange: (l: CvLanguage[]) => void
  onCertificationsChange: (c: CvCertification[]) => void
  onFinish: () => void
  onBack: () => void
  isSaving?: boolean
}

export function LanguagesCertsStep({
  languages,
  certifications,
  onLanguagesChange,
  onCertificationsChange,
  onFinish,
  onBack,
  isSaving,
}: LanguagesCertsStepProps) {
  const [addingLang, setAddingLang] = useState(false)
  const [addingCert, setAddingCert] = useState(false)

  return (
    <div className="grid gap-5">
      <Tabs defaultValue="languages">
        <TabsList>
          <TabsTrigger value="languages">
            Langues ({languages.length})
          </TabsTrigger>
          <TabsTrigger value="certifications">
            Certifications ({certifications.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="languages" className="mt-4 grid gap-3">
          {languages.map((lang) => (
            <div
              className="flex items-center justify-between rounded-md border border-border bg-card p-3"
              key={lang.id}
            >
              <div>
                <p className="text-sm font-semibold">{lang.name}</p>
                <p className="text-xs text-muted-foreground">{lang.level}</p>
              </div>
              <Button
                aria-label={`Supprimer la langue : ${lang.name}`}
                onClick={() =>
                  onLanguagesChange(languages.filter((l) => l.id !== lang.id))
                }
                size="icon"
                type="button"
                variant="ghost"
              >
                <Trash2
                  aria-hidden="true"
                  className="size-4 text-destructive"
                />
              </Button>
            </div>
          ))}
          {addingLang ? (
            <LanguageForm
              onCancel={() => setAddingLang(false)}
              onSave={(v) => {
                onLanguagesChange([...languages, { ...v, id: uuid() }])
                setAddingLang(false)
              }}
            />
          ) : (
            <Button
              className="w-full gap-2"
              onClick={() => setAddingLang(true)}
              type="button"
              variant="outline"
            >
              <Plus aria-hidden="true" className="size-4" />
              Ajouter une langue
            </Button>
          )}
        </TabsContent>

        <TabsContent value="certifications" className="mt-4 grid gap-3">
          {certifications.map((cert) => (
            <div
              className="flex items-start justify-between rounded-md border border-border bg-card p-3"
              key={cert.id}
            >
              <div>
                <p className="text-sm font-semibold">{cert.name}</p>
                <p className="text-xs text-muted-foreground">
                  {cert.issuer} · {cert.date}
                </p>
              </div>
              <Button
                aria-label={`Supprimer la certification : ${cert.name}`}
                onClick={() =>
                  onCertificationsChange(
                    certifications.filter((c) => c.id !== cert.id),
                  )
                }
                size="icon"
                type="button"
                variant="ghost"
              >
                <Trash2
                  aria-hidden="true"
                  className="size-4 text-destructive"
                />
              </Button>
            </div>
          ))}
          {addingCert ? (
            <CertificationForm
              onCancel={() => setAddingCert(false)}
              onSave={(v) => {
                onCertificationsChange([
                  ...certifications,
                  { ...v, id: uuid(), url: v.url ?? undefined },
                ])
                setAddingCert(false)
              }}
            />
          ) : (
            <Button
              className="w-full gap-2"
              onClick={() => setAddingCert(true)}
              type="button"
              variant="outline"
            >
              <Plus aria-hidden="true" className="size-4" />
              Ajouter une certification
            </Button>
          )}
        </TabsContent>
      </Tabs>

      <Separator />

      <div className="flex justify-between">
        <Button onClick={onBack} type="button" variant="outline">
          Retour
        </Button>
        <Button disabled={isSaving} onClick={onFinish} type="button">
          {isSaving ? 'Sauvegarde…' : 'Terminer'}
        </Button>
      </div>
    </div>
  )
}
