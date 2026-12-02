import { Skeleton } from '@/components/ui/skeleton'

type LoadingStateProps = {
  label?: string
  rows?: number
}

export function LoadingState({
  label = 'Chargement en cours',
  rows = 3,
}: LoadingStateProps) {
  return (
    <section aria-label={label} aria-live="polite" className="space-y-5">
      <span className="sr-only">{label}</span>
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton className="h-16 w-full" key={index} />
        ))}
      </div>
    </section>
  )
}
