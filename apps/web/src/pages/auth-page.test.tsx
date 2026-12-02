import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthPage } from '@/pages/auth-page'
import { AuthProvider } from '@/providers/auth-provider'

function renderLoginPage() {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <AuthPage mode="login" />
      </MemoryRouter>
    </AuthProvider>,
  )
}

function renderRegisterPage() {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <AuthPage mode="signup" />
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('AuthPage (login)', () => {
  it('rejects an invalid e-mail with a useful French message', async () => {
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByLabelText(/Adresse e-mail/), 'pas-un-email')
    await user.type(screen.getByLabelText(/Mot de passe/), 'motdepasse1')
    await user.click(screen.getByRole('button', { name: 'Se connecter' }))

    expect(
      await screen.findByText('Saisissez une adresse e-mail valide.'),
    ).toBeInTheDocument()
  })

  it('requires the password before submitting', async () => {
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByLabelText(/Adresse e-mail/), 'nom@exemple.fr')
    await user.click(screen.getByRole('button', { name: 'Se connecter' }))

    expect(
      await screen.findByText('Le mot de passe est requis.'),
    ).toBeInTheDocument()
  })
})

describe('AuthPage (register)', () => {
  it('requires the full name', async () => {
    const user = userEvent.setup()
    renderRegisterPage()

    await user.type(screen.getByLabelText(/Adresse e-mail/), 'nom@exemple.fr')
    await user.type(screen.getAllByLabelText(/Mot de passe/)[0], 'motdepasse1')
    await user.type(
      screen.getByLabelText(/Confirmer le mot de passe/),
      'motdepasse1',
    )
    await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))

    expect(
      await screen.findByText('Le nom doit contenir au moins 2 caractères.'),
    ).toBeInTheDocument()
  })

  it('enforces a minimum password length of 8 characters', async () => {
    const user = userEvent.setup()
    renderRegisterPage()

    await user.type(screen.getByLabelText(/Nom complet/), 'Camille Martin')
    await user.type(screen.getByLabelText(/Adresse e-mail/), 'nom@exemple.fr')
    await user.type(screen.getAllByLabelText(/Mot de passe/)[0], 'court')
    await user.type(screen.getByLabelText(/Confirmer le mot de passe/), 'court')
    await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))

    expect(
      await screen.findByText(
        'Le mot de passe doit contenir au moins 8 caractères.',
      ),
    ).toBeInTheDocument()
  })

  it('rejects mismatched password confirmation', async () => {
    const user = userEvent.setup()
    renderRegisterPage()

    await user.type(screen.getByLabelText(/Nom complet/), 'Camille Martin')
    await user.type(screen.getByLabelText(/Adresse e-mail/), 'nom@exemple.fr')
    await user.type(screen.getAllByLabelText(/Mot de passe/)[0], 'motdepasse1')
    await user.type(
      screen.getByLabelText(/Confirmer le mot de passe/),
      'autrecle1',
    )
    await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))

    expect(
      await screen.findByText('Les mots de passe ne correspondent pas.'),
    ).toBeInTheDocument()
  })
})
