import { render, screen } from '@testing-library/react'
import { EmptyState } from '@/components/feedback/empty-state'

describe('EmptyState', () => {
  it('shows a clear message and its call to action', () => {
    render(
      <EmptyState
        action={<button type="button">Créer mon CV</button>}
        description="Commencez par ajouter votre expérience."
        title="Aucun CV"
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Aucun CV' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Commencez par ajouter votre expérience.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Créer mon CV' }),
    ).toBeInTheDocument()
  })
})
