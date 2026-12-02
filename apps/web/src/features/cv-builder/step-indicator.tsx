import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Step {
  id: string
  label: string
}

interface StepIndicatorProps {
  steps: Step[]
  currentStep: number
  onStepClick?: (index: number) => void
}

export function StepIndicator({
  steps,
  currentStep,
  onStepClick,
}: StepIndicatorProps) {
  return (
    <nav aria-label="Étapes du CV">
      {/* Mobile: compact progress bar */}
      <div className="mb-6 lg:hidden">
        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>{steps[currentStep]?.label}</span>
          <span>
            {currentStep + 1} / {steps.length}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Desktop: numbered steps */}
      <ol className="hidden gap-1 lg:grid">
        {steps.map((step, index) => {
          const isDone = index < currentStep
          const isCurrent = index === currentStep
          return (
            <li key={step.id}>
              <button
                aria-current={isCurrent ? 'step' : undefined}
                className={cn(
                  'flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  isCurrent
                    ? 'bg-accent font-semibold text-accent-foreground'
                    : isDone
                      ? 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      : 'text-muted-foreground/60',
                  onStepClick && index <= currentStep
                    ? 'cursor-pointer'
                    : 'cursor-default',
                )}
                disabled={!onStepClick || index > currentStep}
                onClick={() => onStepClick?.(index)}
                type="button"
              >
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold',
                    isCurrent
                      ? 'bg-primary text-primary-foreground'
                      : isDone
                        ? 'bg-success/20 text-success'
                        : 'bg-muted text-muted-foreground',
                  )}
                >
                  {isDone ? (
                    <Check aria-hidden="true" className="size-3.5" />
                  ) : (
                    index + 1
                  )}
                </span>
                {step.label}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
