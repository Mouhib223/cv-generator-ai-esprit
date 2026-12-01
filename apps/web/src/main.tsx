import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/manrope'
import '@fontsource/dm-serif-display/400.css'
import App from '@/App'
import '@/index.css'
import { ThemeProvider, useTheme } from '@/providers/theme-provider'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from 'sonner'

const queryClient = new QueryClient()

function AppProviders() {
  const { theme } = useTheme()

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TooltipProvider>
          <App />
          <Toaster position="top-right" richColors theme={theme} />
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AppProviders />
    </ThemeProvider>
  </StrictMode>,
)
