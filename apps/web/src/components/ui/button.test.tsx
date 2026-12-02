import { render, screen } from '@testing-library/react'
import { Button } from '@/components/ui/button'

describe('Button', () => {
  it('renders its label and supports disabled state', () => {
    render(<Button disabled>Créer un CV</Button>)

    expect(screen.getByRole('button', { name: 'Créer un CV' })).toBeDisabled()
  })
})
