import {
  Copy,
  ExternalLink,
  History,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '@/components/feedback/confirm-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { CvSummary } from '@/lib/api/types'
import { useDeleteCv, useDuplicateCv } from './use-cvs'

const TEMPLATE_LABELS: Record<string, string> = {
  classic: 'Classique',
  modern: 'Moderne',
  minimal: 'Minimal',
}

const STATUS_LABELS: Record<string, string> = {
  draft: 'Brouillon',
  complete: 'Complet',
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

interface CvCardProps {
  cv: CvSummary
}

export function CvCard({ cv }: CvCardProps) {
  const deleteCv = useDeleteCv()
  const duplicateCv = useDuplicateCv()

  return (
    <Card className="flex flex-col transition-shadow hover:shadow-soft">
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-foreground">
            {cv.title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {TEMPLATE_LABELS[cv.template] ?? cv.template}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              aria-label={`Actions pour ${cv.title}`}
              className="shrink-0"
              size="icon"
              variant="ghost"
            >
              <MoreHorizontal aria-hidden="true" className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to={`/app/cvs/${cv.id}`}>
                <Pencil aria-hidden="true" className="mr-2 size-4" />
                Modifier
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to={`/app/cvs/${cv.id}/versions`}>
                <History aria-hidden="true" className="mr-2 size-4" />
                Historique
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={duplicateCv.isPending}
              onSelect={() => duplicateCv.mutate(cv.id)}
            >
              <Copy aria-hidden="true" className="mr-2 size-4" />
              Dupliquer
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <ConfirmDialog
              confirmLabel="Supprimer"
              description="Cette action est irréversible. Le CV et toutes ses versions seront supprimés."
              onConfirm={() => deleteCv.mutate(cv.id)}
              title={`Supprimer "${cv.title}" ?`}
              trigger={
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={(e) => e.preventDefault()}
                >
                  <Trash2 aria-hidden="true" className="mr-2 size-4" />
                  Supprimer
                </DropdownMenuItem>
              }
            />
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="flex-1 pb-3">
        <Badge variant={cv.status === 'complete' ? 'default' : 'secondary'}>
          {STATUS_LABELS[cv.status] ?? cv.status}
        </Badge>
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <p className="text-xs text-muted-foreground">
          Modifié le {formatDate(cv.updatedAt)}
        </p>
        <Button asChild size="sm" variant="ghost">
          <Link to={`/app/cvs/${cv.id}`}>
            <ExternalLink aria-hidden="true" className="mr-1 size-3" />
            Ouvrir
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
