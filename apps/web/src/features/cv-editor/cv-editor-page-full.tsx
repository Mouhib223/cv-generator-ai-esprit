/**
 * CvEditorPageFull — the main CV editing screen.
 * Left pane: multi-step form + AI panel + customization.
 * Right pane: live CV preview (updates on every change).
 * On mobile: tabs toggle between form and preview.
 */

import { useCallback, useState } from 'react'
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AiPanel } from '@/features/ai/ai-panel'
import { EducationStep } from '@/features/cv-builder/education-step'
import { ExperienceStep } from '@/features/cv-builder/experience-step'
import { LanguagesCertsStep } from '@/features/cv-builder/languages-certs-step'
import { PersonalInfoStep } from '@/features/cv-builder/personal-info-step'
import { SkillsStep } from '@/features/cv-builder/skills-step'
import { StepIndicator } from '@/features/cv-builder/step-indicator'
import { TemplateCustomizer } from '@/features/cv-templates/template-customizer'
import { CvPreview } from '@/features/cv-templates/cv-preview'
import { useCv, useUpdateCv } from '@/features/cvs/use-cvs'
import type {
  CvDetail,
  CvExperience,
  CvEducation,
  CvSkill,
  CvLanguage,
  CvCertification,
} from '@/lib/api/types'

function SaveIndicator({
  status,
}: {
  status: 'idle' | 'saving' | 'saved' | 'error'
}) {
  if (status === 'idle') return null
  return (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      {status === 'saving' && (
        <>
          <Loader2 aria-hidden="true" className="size-3 animate-spin" />
          Sauvegarde…
        </>
      )}
      {status === 'saved' && (
        <>
          <CheckCircle2 aria-hidden="true" className="size-3 text-success" />
          Sauvegardé
        </>
      )}
      {status === 'error' && (
        <>
          <AlertCircle aria-hidden="true" className="size-3 text-destructive" />
          Erreur de sauvegarde
        </>
      )}
    </span>
  )
}
import type { PersonalInfoFormValues } from '@/lib/cv-schemas'

const STEPS = [
  { id: 'personal', label: 'Informations personnelles' },
  { id: 'experience', label: 'Expériences' },
  { id: 'education', label: 'Formation' },
  { id: 'skills', label: 'Compétences' },
  { id: 'languages', label: 'Langues & Certifications' },
  { id: 'ai', label: 'Assistant IA' },
  { id: 'customize', label: 'Personnalisation' },
]

function EditorContent({ cv: initialCv }: { cv: CvDetail }) {
  // Local draft is the source of truth between saves; the server is
  // synchronized via autosave (updateCv). No sync effect: a refetch would
  // clobber unsaved user edits.
  const [cv, setCv] = useState<CvDetail>(initialCv)
  const [step, setStep] = useState(0)
  const [saveStatus, setSaveStatus] = useState<
    'idle' | 'saving' | 'saved' | 'error'
  >('idle')
  const updateCv = useUpdateCv(cv.id)

  const save = useCallback(
    async (partial: Partial<CvDetail>) => {
      setCv((current) => ({ ...current, ...partial }))
      setSaveStatus('saving')
      try {
        await updateCv.mutateAsync(partial)
        setSaveStatus('saved')
        setTimeout(() => setSaveStatus('idle'), 2000)
      } catch {
        setSaveStatus('error')
      }
    },
    [updateCv],
  )

  const handlePersonalInfo = async (values: PersonalInfoFormValues) => {
    await save({ personalInfo: { ...cv.personalInfo, ...values } })
    setStep(1)
  }

  const handleExperiences = async (experiences: CvExperience[]) => {
    await save({ experiences })
    setStep(2)
  }

  const handleEducations = async (educations: CvEducation[]) => {
    await save({ educations })
    setStep(3)
  }

  const handleSkills = async (skills: CvSkill[]) => {
    await save({ skills })
    setStep(4)
  }

  const handleLanguagesCerts = async (
    languages: CvLanguage[],
    certifications: CvCertification[],
  ) => {
    await save({ languages, certifications })
    setStep(5)
  }

  const handleSummaryAccepted = (summary: string) => {
    setCv((prev) => ({ ...prev, summary }))
    void updateCv.mutateAsync({ summary })
  }

  const handleExperienceAccepted = (
    experienceId: string,
    description: string,
  ) => {
    const experiences = cv.experiences.map((e) =>
      e.id === experienceId ? { ...e, description } : e,
    )
    setCv((prev) => ({ ...prev, experiences }))
    void updateCv.mutateAsync({ experiences })
  }

  const form = (
    <div className="flex min-h-0 flex-col gap-6 overflow-y-auto">
      <div className="flex justify-end">
        <SaveIndicator status={saveStatus} />
      </div>
      <StepIndicator
        currentStep={step}
        onStepClick={(i) => i <= step && setStep(i)}
        steps={STEPS}
      />
      <div className="min-h-0 flex-1">
        {step === 0 && (
          <PersonalInfoStep
            defaultValues={cv.personalInfo}
            isSaving={updateCv.isPending}
            onNext={handlePersonalInfo}
          />
        )}
        {step === 1 && (
          <ExperienceStep
            experiences={cv.experiences}
            isSaving={updateCv.isPending}
            onBack={() => setStep(0)}
            onChange={(exp) => setCv((p) => ({ ...p, experiences: exp }))}
            onNext={() => void handleExperiences(cv.experiences)}
          />
        )}
        {step === 2 && (
          <EducationStep
            educations={cv.educations}
            isSaving={updateCv.isPending}
            onBack={() => setStep(1)}
            onChange={(edu) => setCv((p) => ({ ...p, educations: edu }))}
            onNext={() => void handleEducations(cv.educations)}
          />
        )}
        {step === 3 && (
          <SkillsStep
            isSaving={updateCv.isPending}
            onBack={() => setStep(2)}
            onChange={(skills) => setCv((p) => ({ ...p, skills }))}
            onNext={() => void handleSkills(cv.skills)}
            skills={cv.skills}
          />
        )}
        {step === 4 && (
          <LanguagesCertsStep
            certifications={cv.certifications}
            isSaving={updateCv.isPending}
            languages={cv.languages}
            onBack={() => setStep(3)}
            onCertificationsChange={(c) =>
              setCv((p) => ({ ...p, certifications: c }))
            }
            onFinish={() =>
              void handleLanguagesCerts(cv.languages, cv.certifications)
            }
            onLanguagesChange={(l) => setCv((p) => ({ ...p, languages: l }))}
          />
        )}
        {step === 5 && (
          <div className="grid gap-6">
            <AiPanel
              cv={cv}
              onExperienceAccepted={handleExperienceAccepted}
              onSummaryAccepted={handleSummaryAccepted}
            />
            <div className="flex justify-between">
              <Button onClick={() => setStep(4)} variant="outline">
                Retour
              </Button>
              <Button onClick={() => setStep(6)}>Continuer</Button>
            </div>
          </div>
        )}
        {step === 6 && (
          <div className="grid gap-6">
            <TemplateCustomizer
              customization={cv.customization}
              template={cv.template}
              onTemplateChange={(t) => {
                setCv((p) => ({ ...p, template: t }))
                void updateCv.mutateAsync({ template: t })
              }}
              onCustomizationChange={(c) => {
                setCv((p) => ({ ...p, customization: c }))
                void updateCv.mutateAsync({ customization: c })
              }}
            />
            <div className="flex justify-between">
              <Button onClick={() => setStep(5)} variant="outline">
                Retour
              </Button>
              <Button onClick={() => setStep(0)} variant="outline">
                Revenir au début
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  const preview = (
    <div className="overflow-auto rounded-lg border border-border bg-muted/40 p-4">
      <div
        className="origin-top-left"
        style={{
          transform: 'scale(0.6)',
          width: '166.67%',
          transformOrigin: 'top left',
        }}
      >
        <CvPreview cv={cv} />
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile: tabs */}
      <div className="lg:hidden">
        <Tabs defaultValue="form">
          <TabsList className="mb-4 w-full">
            <TabsTrigger className="flex-1" value="form">
              Formulaire
            </TabsTrigger>
            <TabsTrigger className="flex-1" value="preview">
              Aperçu
            </TabsTrigger>
          </TabsList>
          <TabsContent value="form">{form}</TabsContent>
          <TabsContent value="preview">{preview}</TabsContent>
        </Tabs>
      </div>

      {/* Desktop: two panes */}
      <div className="hidden lg:grid lg:grid-cols-[480px_1fr] lg:gap-8">
        <div className="overflow-y-auto">{form}</div>
        <div className="sticky top-20 h-[calc(100vh-6rem)] overflow-auto">
          {preview}
        </div>
      </div>
    </>
  )
}

export function CvEditorPageFull() {
  const { cvId } = useParams<{ cvId: string }>()
  const navigate = useNavigate()
  const { data: cv, isLoading, isError, error, refetch } = useCv(cvId ?? '')

  if (!cvId) {
    navigate('/app/cvs')
    return null
  }

  if (isLoading) return <LoadingState label="Chargement du CV" rows={4} />

  if (isError || !cv)
    return (
      <ErrorState
        description={error?.message ?? 'Impossible de charger ce CV.'}
        onRetry={() => void refetch()}
      />
    )

  return <EditorContent cv={cv} />
}
