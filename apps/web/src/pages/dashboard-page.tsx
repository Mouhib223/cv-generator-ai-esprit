import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/empty-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { ErrorState } from '@/components/feedback/error-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { CvCard } from '@/features/cvs/cv-card'
import { useCvList } from '@/features/cvs/use-cvs'

export function DashboardPage() {
  const { data: cvs, isLoading, isError, error, refetch } = useCvList()

  return (
    <>
      <PageHeader
        actions={
          <Button asChild className="gap-2">
            <Link to="/app/cvs">
              <Plus aria-hidden="true" className="size-4" />
              Nouveau CV
            </Link>
          </Button>
        }
        description="Retrouvez vos documents et reprenez votre travail."
        title="Vue d'ensemble"
      />

      {isLoading ? (
        <LoadingState label="Chargement de vos CV" rows={3} />
      ) : isError ? (
        <ErrorState
          description={error?.message ?? 'Impossible de charger vos CV.'}
          onRetry={() => void refetch()}
        />
      ) : !cvs || cvs.length === 0 ? (
        <EmptyState
          action={
            <Button asChild>
              <Link to="/app/cvs">Créer mon premier CV</Link>
            </Button>
          }
          description="Créez votre premier CV pour rassembler vos expériences, votre formation et vos compétences."
          title="Aucun CV pour le moment"
        />
      ) : (
        <section aria-label="Vos CV récents">
          <h2 className="mb-4 text-sm font-semibold uppercase text-muted-foreground">
            Récents
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cvs.slice(0, 6).map((cv) => (
              <CvCard key={cv.id} cv={cv} />
            ))}
          </div>
          {cvs.length > 6 ? (
            <div className="mt-6">
              <Button asChild variant="outline">
                <Link to="/app/cvs">Voir tous les CV</Link>
              </Button>
            </div>
          ) : null}
        </section>
      )}
    </>
  )
}
