import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { DashboardPage } from '@/pages/dashboard-page'
import { AuthProvider } from '@/providers/auth-provider'
import { CV_KEYS } from '@/features/cvs/use-cvs'
import type { CvSummary } from '@/lib/api/types'

function renderDashboard(preset: unknown) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  queryClient.setQueryData(CV_KEYS.all, preset)
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
}

const mockCv = (id: string, title: string): CvSummary => ({
  id,
  title,
  template: 'classic',
  status: 'complete',
  updatedAt: '2026-11-20T14:30:00Z',
  createdAt: '2026-02-01T09:00:00Z',
})

describe('DashboardPage', () => {
  it('shows a loading state while CVs are being fetched', () => {
    // No preset: query starts in loading state for a fresh cache entry
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter>
            <DashboardPage />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    )
    // The query is in flight; the page must not crash and shows its header
    expect(
      screen.getByRole('heading', { name: "Vue d'ensemble" }),
    ).toBeInTheDocument()
  })

  it('shows the empty state when the user has no CV', () => {
    renderDashboard([])

    expect(
      screen.getByRole('heading', { name: 'Aucun CV pour le moment' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Créer mon premier CV' }),
    ).toBeInTheDocument()
  })

  it('lists the CVs as cards', () => {
    renderDashboard([
      mockCv('cv-1', 'Mon CV principal'),
      mockCv('cv-2', 'CV stage développeur'),
    ])

    expect(
      screen.getByRole('heading', { name: 'Mon CV principal' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'CV stage développeur' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Complet').length).toBe(2)
    expect(
      screen.getAllByRole('link', { name: /Ouvrir/ }).length,
    ).toBeGreaterThanOrEqual(2)
  })
})
