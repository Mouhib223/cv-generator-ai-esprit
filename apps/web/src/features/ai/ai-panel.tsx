/**
 * AiPanel — UI for the three AI assistant actions.
 * Each action returns a proposal the user must explicitly accept, edit or reject.
 * Results are NEVER applied automatically.
 *
 * Wired to the service layer (use-ai.ts → apiClient → MockApiAdapter).
 * Phase 7 connects this to the real LLM via HttpApiAdapter.
 */

import { Bot, Check, RefreshCw, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  useGenerateSummary,
  useOptimizeExperience,
  useSynthesizeSkills,
} from './use-ai'
import type { CvDetail } from '@/lib/api/types'

// ─── Proposal box ─────────────────────────────────────────────────────────────

interface ProposalBoxProps {
  value: string
  onChange: (v: string) => void
  onAccept: (v: string) => void
  onReject: () => void
  label: string
}

function ProposalBox({
  value,
  onChange,
  onAccept,
  onReject,
  label,
}: ProposalBoxProps) {
  return (
    <div className="mt-3 grid gap-3 rounded-md border border-primary/30 bg-primary/5 p-4">
      <p className="flex items-center gap-2 text-xs font-semibold text-primary">
        <Sparkles aria-hidden="true" className="size-3.5" />
        Proposition de l'IA — vérifiez avant d'accepter
      </p>
      <Textarea
        aria-label={label}
        className="min-h-24 bg-background"
        onChange={(e) => onChange(e.target.value)}
        value={value}
      />
      <div className="flex gap-2">
        <Button
          className="gap-1.5"
          onClick={() => onAccept(value)}
          size="sm"
          variant="default"
        >
          <Check aria-hidden="true" className="size-4" />
          Accepter
        </Button>
        <Button
          className="gap-1.5"
          onClick={onReject}
          size="sm"
          variant="outline"
        >
          <X aria-hidden="true" className="size-4" />
          Rejeter
        </Button>
      </div>
    </div>
  )
}

// ─── Summary action ───────────────────────────────────────────────────────────

function SummaryAction({
  cvId,
  currentSummary,
  onAccept,
}: {
  cvId: string
  currentSummary: string
  onAccept: (summary: string) => void
}) {
  const generate = useGenerateSummary()
  const [proposal, setProposal] = useState<string | null>(null)

  const handleGenerate = () => {
    generate.mutate(cvId, {
      onSuccess: (res) => setProposal(res.summary),
      onError: (err) =>
        toast.error(err.message || 'Erreur lors de la génération du résumé.'),
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">
            Résumé professionnel
          </p>
          <p className="text-xs text-muted-foreground">
            Génère un résumé de 2 à 3 phrases basé sur vos expériences réelles.
          </p>
        </div>
        <Button
          className="shrink-0 gap-2"
          disabled={generate.isPending}
          onClick={handleGenerate}
          size="sm"
          variant="outline"
        >
          {generate.isPending ? (
            <>
              <RefreshCw aria-hidden="true" className="size-4 animate-spin" />
              Génération…
            </>
          ) : (
            <>
              <Sparkles aria-hidden="true" className="size-4" />
              Générer
            </>
          )}
        </Button>
      </div>

      {generate.isPending ? (
        <div className="mt-3 grid gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      ) : proposal !== null ? (
        <ProposalBox
          label="Résumé proposé par l'IA"
          onChange={setProposal}
          onAccept={(v) => {
            onAccept(v)
            setProposal(null)
            toast.success('Résumé appliqué.')
          }}
          onReject={() => setProposal(null)}
          value={proposal}
        />
      ) : currentSummary ? (
        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
          Actuel : {currentSummary}
        </p>
      ) : null}
    </div>
  )
}

// ─── Skills synthesis action ──────────────────────────────────────────────────

function SkillsSynthesisAction({ cvId }: { cvId: string }) {
  const synthesize = useSynthesizeSkills()
  const [proposal, setProposal] = useState<string | null>(null)

  const handleSynthesize = () => {
    synthesize.mutate(cvId, {
      onSuccess: (res) => {
        const formatted =
          res.categories
            .map((c) => `${c.category} : ${c.skills.join(', ')}`)
            .join('\n') +
          (res.keywords.length
            ? `\nMots-clés : ${res.keywords.join(', ')}`
            : '')
        setProposal(formatted)
      },
      onError: (err) =>
        toast.error(err.message || 'Erreur lors de la synthèse.'),
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">
            Synthèse des compétences
          </p>
          <p className="text-xs text-muted-foreground">
            Catégorise vos compétences et suggère des mots-clés sectoriels.
          </p>
        </div>
        <Button
          className="shrink-0 gap-2"
          disabled={synthesize.isPending}
          onClick={handleSynthesize}
          size="sm"
          variant="outline"
        >
          {synthesize.isPending ? (
            <>
              <RefreshCw aria-hidden="true" className="size-4 animate-spin" />
              Analyse…
            </>
          ) : (
            <>
              <Sparkles aria-hidden="true" className="size-4" />
              Analyser
            </>
          )}
        </Button>
      </div>

      {synthesize.isPending ? (
        <div className="mt-3 grid gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      ) : proposal !== null ? (
        <ProposalBox
          label="Synthèse proposée par l'IA"
          onChange={setProposal}
          onAccept={() => {
            setProposal(null)
            toast.success(
              'Synthèse notée — ajoutez les compétences suggérées manuellement.',
            )
          }}
          onReject={() => setProposal(null)}
          value={proposal}
        />
      ) : null}
    </div>
  )
}

// ─── Experience optimization action ──────────────────────────────────────────

function ExperienceOptimizationAction({
  cvId,
  cv,
  onAccept,
}: {
  cvId: string
  cv: CvDetail
  onAccept: (experienceId: string, description: string) => void
}) {
  const optimize = useOptimizeExperience()
  const [selectedExpId, setSelectedExpId] = useState<string>(
    cv.experiences[0]?.id ?? '',
  )
  const [proposal, setProposal] = useState<string | null>(null)

  if (cv.experiences.length === 0) {
    return (
      <div>
        <p className="text-sm font-semibold text-foreground">
          Amélioration d'expérience
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Ajoutez au moins une expérience pour utiliser cette fonctionnalité.
        </p>
      </div>
    )
  }

  const handleOptimize = () => {
    optimize.mutate(
      { cvId, experienceId: selectedExpId },
      {
        onSuccess: (res) => setProposal(res.optimizedDescription),
        onError: (err) =>
          toast.error(err.message || "Erreur lors de l'amélioration."),
      },
    )
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">
            Amélioration d'expérience
          </p>
          <p className="text-xs text-muted-foreground">
            Réécrit la description avec un style orienté action.
          </p>
        </div>
        <Button
          className="shrink-0 gap-2"
          disabled={optimize.isPending || !selectedExpId}
          onClick={handleOptimize}
          size="sm"
          variant="outline"
        >
          {optimize.isPending ? (
            <>
              <RefreshCw aria-hidden="true" className="size-4 animate-spin" />
              Réécriture…
            </>
          ) : (
            <>
              <Sparkles aria-hidden="true" className="size-4" />
              Améliorer
            </>
          )}
        </Button>
      </div>

      <select
        aria-label="Choisir l'expérience à améliorer"
        className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        onChange={(e) => {
          setSelectedExpId(e.target.value)
          setProposal(null)
        }}
        value={selectedExpId}
      >
        {cv.experiences.map((exp) => (
          <option key={exp.id} value={exp.id}>
            {exp.role} — {exp.company}
          </option>
        ))}
      </select>

      {optimize.isPending ? (
        <div className="grid gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      ) : proposal !== null ? (
        <ProposalBox
          label="Description améliorée par l'IA"
          onChange={setProposal}
          onAccept={(v) => {
            onAccept(selectedExpId, v)
            setProposal(null)
            toast.success('Description mise à jour.')
          }}
          onReject={() => setProposal(null)}
          value={proposal}
        />
      ) : null}
    </div>
  )
}

// ─── Main panel ───────────────────────────────────────────────────────────────

interface AiPanelProps {
  cv: CvDetail
  onSummaryAccepted: (summary: string) => void
  onExperienceAccepted: (experienceId: string, description: string) => void
}

export function AiPanel({
  cv,
  onSummaryAccepted,
  onExperienceAccepted,
}: AiPanelProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Bot aria-hidden="true" className="size-5 text-primary" />
          <CardTitle className="text-base">Assistant IA</CardTitle>
        </div>
        <CardDescription>
          Chaque proposition doit être vérifiée et acceptée manuellement. L'IA
          ne modifie jamais votre CV sans votre accord.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <SummaryAction
          cvId={cv.id}
          currentSummary={cv.summary}
          onAccept={onSummaryAccepted}
        />
        <Separator />
        <SkillsSynthesisAction cvId={cv.id} />
        <Separator />
        <ExperienceOptimizationAction
          cv={cv}
          cvId={cv.id}
          onAccept={onExperienceAccepted}
        />
      </CardContent>
    </Card>
  )
}
