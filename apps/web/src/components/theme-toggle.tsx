import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/providers/theme-provider'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'light' ? 'sombre' : 'clair'

  return (
    <Button
      aria-label={`Activer le thème ${nextTheme}`}
      onClick={toggleTheme}
      size="icon"
      title={`Activer le thème ${nextTheme}`}
      variant="ghost"
    >
      {theme === 'light' ? (
        <Moon aria-hidden="true" />
      ) : (
        <Sun aria-hidden="true" />
      )}
    </Button>
  )
}
