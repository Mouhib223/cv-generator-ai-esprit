import { History, RotateCcw } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { useCv, useCvVersions, useRestoreVersion } from '@/features/cvs/use-cvs'

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function VersionHistoryPage() {
  const { cvId } = useParams<{ cvId: string }>()
  const { data: cv } = useCv(cvId ?? '')
  const {
    data: versions,
    isLoading,
    isError,
    error,
    refetch,
  } = useCvVersions(cvId ?? '')
  const restoreVersion = useRestoreVersion(cvId ?? '')

  if (!cvId) return null

  return (
    <>
      <PageHeader
        actions={
          <Button asChild variant="outline">
            <Link to={`/app/cvs/${cvId}`}>Retour à l'éditeur</Link>
          </Button>
        }
        description={
          cv
            ? `Historique des versions de "${cv.title}"`
            : 'Historique des versions'
        }
        title="Historique"
      />

      {isLoading ? (
        <LoadingState label="Chargement de l'historique" rows={3} />
      ) : isError ? (
        <ErrorState
          description={error?.message ?? "Impossible de charger l'historique."}
          onRetry={() => void refetch()}
        />
      ) : !versions || versions.length === 0 ? (
        <EmptyState
          description="Sauvegardez une version depuis l'éditeur pour commencer votre historique."
          icon={History}
          title="Aucune version sauvegardée"
        />
      ) : (
        <section aria-label="Versions sauvegardées">
          <div className="grid gap-3">
            {versions.map((version) => (
              <Card key={version.id}>
                <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {version.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(version.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <ConfirmDialog
                      confirmLabel="Restaurer"
                      description="La version actuelle sera remplacée par cette version. L'état actuel n'est pas sauvegardé automatiquement."
                      onConfirm={() => restoreVersion.mutate(version.id)}
                      title={`Restaurer "${version.label}" ?`}
                      trigger={
                        <Button
                          className="gap-2"
                          disabled={restoreVersion.isPending}
                          size="sm"
                          variant="outline"
                        >
                          <RotateCcw aria-hidden="true" className="size-4" />
                          Restaurer
                        </Button>
                      }
                    />
                  </div>
                </CardHeader>
                <CardContent className="pb-3">
                  <p className="text-xs text-muted-foreground">
                    {version.snapshot.experiences.length} expérience(s) ·{' '}
                    {version.snapshot.skills.length} compétence(s) ·{' '}
                    {version.snapshot.educations.length} formation(s)
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
