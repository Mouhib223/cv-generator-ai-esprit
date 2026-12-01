import { useId, type ReactNode } from 'react'
import { Label } from '@/components/ui/label'

type FieldControlProps = {
  id: string
  'aria-invalid': boolean
  'aria-describedby'?: string
}

type FormFieldProps = {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: (props: FieldControlProps) => ReactNode
}

export function FormField({
  label,
  hint,
  error,
  required,
  children,
}: FormFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-destructive">
            *
          </span>
        ) : null}
      </Label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby':
          [hint ? hintId : undefined, error ? errorId : undefined]
            .filter(Boolean)
            .join(' ') || undefined,
      })}
      {hint ? (
        <p className="text-sm text-muted-foreground" id={hintId}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          className="text-sm font-medium text-destructive"
          id={errorId}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}
