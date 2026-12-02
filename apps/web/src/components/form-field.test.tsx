import { render, screen } from '@testing-library/react'
import { FormField } from '@/components/form-field'

describe('FormField', () => {
  it('associates the label, hint and validation error with its control', () => {
    render(
      <FormField
        error="Adresse invalide"
        hint="Format nom@exemple.fr"
        label="E-mail"
      >
        {(props) => <input {...props} />}
      </FormField>,
    )

    const input = screen.getByRole('textbox', { name: 'E-mail' })

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.getAttribute('aria-describedby')).toContain('hint')
    expect(screen.getByRole('alert')).toHaveTextContent('Adresse invalide')
  })
})
