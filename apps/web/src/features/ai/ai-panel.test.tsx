import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AiPanel } from '@/features/ai/ai-panel'
import { apiClient } from '@/lib/api/client'
import type { CvDetail } from '@/lib/api/types'

// The UI must talk to the service layer, not to mock data directly.
// In tests we stub the adapter, exactly as Phase 5/6/7 will swap it.
jest.mock('@/lib/api/client', () => ({
  apiClient: {
    generateSummary: jest.fn(),
    synthesizeSkills: jest.fn(),
    optimizeExperience: jest.fn(),
  },
}))

const mockedGenerate = apiClient.generateSummary as jest.Mock

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
})

function renderPanel(props: {
  cv: CvDetail
  onSummaryAccepted: (s: string) => void
  onExperienceAccepted: (id: string, d: string) => void
}) {
  return render(
    <QueryClientProvider client={queryClient}>
      <AiPanel
        cv={props.cv}
        onExperienceAccepted={props.onExperienceAccepted}
        onSummaryAccepted={props.onSummaryAccepted}
      />
    </QueryClientProvider>,
  )
}

const cv: CvDetail = {
  id: 'cv-1',
  title: 'Mon CV',
  template: 'classic',
  status: 'draft',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  personalInfo: {
    fullName: 'Camille Martin',
    jobTitle: 'Cheffe de projet',
    email: 'camille@exemple.fr',
    phone: '',
    address: '',
  },
  summary: '',
  experiences: [
    {
      id: 'exp-1',
      company: 'Atelier',
      role: 'Cheffe de projet',
      location: 'Paris',
      startDate: '2022-03',
      current: false,
      description: 'Initial',
    },
  ],
  educations: [],
  skills: [],
  languages: [],
  certifications: [],
  customization: {
    accentColor: '#176247',
    font: 'manrope',
    spacing: 'normal',
    sectionOrder: [],
    hiddenSections: [],
  },
}

describe('AiPanel proposals', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows the AI proposal and applies it only after the user accepts', async () => {
    mockedGenerate.mockResolvedValue({
      summary: 'Résumé proposé par l\u2019IA.',
    })
    const onSummaryAccepted = jest.fn()

    renderPanel({
      cv,
      onExperienceAccepted: jest.fn(),
      onSummaryAccepted,
    })

    // Nothing applied before any action
    expect(onSummaryAccepted).not.toHaveBeenCalled()

    // Generate
    fireEvent.click(screen.getByRole('button', { name: /Générer/ }))

    // Proposal appears and is editable, but still not applied
    const textarea = await screen.findByLabelText("Résumé proposé par l'IA")
    expect(textarea).toHaveValue('Résumé proposé par l\u2019IA.')
    expect(onSummaryAccepted).not.toHaveBeenCalled()

    // Accept
    fireEvent.click(screen.getByRole('button', { name: 'Accepter' }))
    await waitFor(() => expect(onSummaryAccepted).toHaveBeenCalledTimes(1))
    expect(onSummaryAccepted).toHaveBeenCalledWith(
      'Résumé proposé par l\u2019IA.',
    )
  })

  it('discards the proposal when the user rejects it', async () => {
    mockedGenerate.mockResolvedValue({
      summary: 'Résumé à rejeter.',
    })
    const onSummaryAccepted = jest.fn()

    renderPanel({
      cv,
      onExperienceAccepted: jest.fn(),
      onSummaryAccepted,
    })

    fireEvent.click(screen.getByRole('button', { name: /Générer/ }))

    expect(
      await screen.findByLabelText("Résumé proposé par l'IA"),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Rejeter' }))

    await waitFor(() =>
      expect(
        screen.queryByLabelText("Résumé proposé par l'IA"),
      ).not.toBeInTheDocument(),
    )
    expect(onSummaryAccepted).not.toHaveBeenCalled()
  })

  it('lets the user edit the proposal before accepting', async () => {
    mockedGenerate.mockResolvedValue({ summary: 'Proposition brute.' })
    const onSummaryAccepted = jest.fn()

    renderPanel({
      cv,
      onExperienceAccepted: jest.fn(),
      onSummaryAccepted,
    })

    fireEvent.click(screen.getByRole('button', { name: /Générer/ }))
    const textarea = await screen.findByLabelText("Résumé proposé par l'IA")

    fireEvent.change(textarea, {
      target: { value: 'Proposition corrigée par moi.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Accepter' }))

    await waitFor(() =>
      expect(onSummaryAccepted).toHaveBeenCalledWith(
        'Proposition corrigée par moi.',
      ),
    )
  })
})
