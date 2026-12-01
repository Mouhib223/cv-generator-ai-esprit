import { FileText } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description: string
  icon?: LucideIcon
  action?: ReactNode
}

export function EmptyState({
  title,
  description,
  icon: Icon = FileText,
  action,
}: EmptyStateProps) {
  return (
    <section
      aria-labelledby="empty-state-title"
      className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center"
    >
      <span className="mb-5 grid size-12 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2
        className="text-xl font-semibold text-foreground"
        id="empty-state-title"
      >
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </section>
  )
}
