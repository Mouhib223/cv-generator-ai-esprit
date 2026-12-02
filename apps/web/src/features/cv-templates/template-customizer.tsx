import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { CvCustomization, CvTemplate } from '@/lib/api/types'

const ACCENT_COLORS = [
  { value: '#176247', label: 'Vert forêt' },
  { value: '#1d4ed8', label: 'Bleu professionnel' },
  { value: '#7c3aed', label: 'Violet' },
  { value: '#b91c1c', label: 'Rouge sobre' },
  { value: '#374151', label: 'Gris anthracite' },
  { value: '#0f766e', label: 'Teal' },
]

interface TemplateCustomizerProps {
  template: CvTemplate
  customization: CvCustomization
  onTemplateChange: (t: CvTemplate) => void
  onCustomizationChange: (c: CvCustomization) => void
}

export function TemplateCustomizer({
  template,
  customization,
  onTemplateChange,
  onCustomizationChange,
}: TemplateCustomizerProps) {
  return (
    <div className="grid gap-5">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Template</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div className="grid grid-cols-3 gap-3">
            {(['classic', 'modern', 'minimal'] as CvTemplate[]).map((t) => (
              <button
                className={`rounded-lg border-2 p-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  template === t
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border text-muted-foreground hover:border-muted-foreground'
                }`}
                key={t}
                onClick={() => onTemplateChange(t)}
                type="button"
              >
                {t === 'classic'
                  ? 'Classique'
                  : t === 'modern'
                    ? 'Moderne'
                    : 'Minimal'}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Couleur d'accent</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {ACCENT_COLORS.map(({ value, label }) => (
              <button
                aria-label={label}
                aria-pressed={customization.accentColor === value}
                className={`size-8 rounded-full border-2 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  customization.accentColor === value
                    ? 'border-foreground scale-110'
                    : 'border-transparent'
                }`}
                key={value}
                onClick={() =>
                  onCustomizationChange({
                    ...customization,
                    accentColor: value,
                  })
                }
                style={{ backgroundColor: value }}
                type="button"
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Espacement</CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            value={customization.spacing}
            onValueChange={(v) =>
              onCustomizationChange({
                ...customization,
                spacing: v as CvCustomization['spacing'],
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="compact">Compact</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="relaxed">Aéré</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
    </div>
  )
}
