import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'

export function DashboardPage() {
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
        title="Vue d’ensemble"
      />
      <section aria-label="Vos documents" className="border-b border-border">
        <EmptyState
          action={
            <Button asChild>
              <Link to="/app/cvs">Créer mon premier CV</Link>
            </Button>
          }
          description="Créez votre premier CV pour rassembler vos expériences, votre formation et vos compétences au même endroit."
          title="Aucun CV pour le moment"
        />
      </section>
    </>
  )
}
