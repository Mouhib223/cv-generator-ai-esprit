import { CircleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ErrorStateProps = {
  title?: string
  description: string
  onRetry?: () => void
}

export function ErrorState({
  title = 'Une erreur est survenue',
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <section
      aria-live="assertive"
      className="flex flex-col items-start gap-3 border-l-2 border-destructive py-2 pl-4"
    >
      <div className="flex items-center gap-2 text-destructive">
        <CircleAlert aria-hidden="true" className="size-5" />
        <h2 className="font-semibold">{title}</h2>
      </div>
      <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      {onRetry ? (
        <Button onClick={onRetry} variant="outline">
          Réessayer
        </Button>
      ) : null}
    </section>
  )
}
