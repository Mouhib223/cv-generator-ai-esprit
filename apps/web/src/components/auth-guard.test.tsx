import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthGuard } from '@/components/auth-guard'
import { AuthProvider } from '@/providers/auth-provider'
import { apiClient } from '@/lib/api/client'

jest.mock('@/lib/api/client', () => ({
  apiClient: {
    restoreSession: jest.fn(),
    logout: jest.fn(),
  },
}))

jest.mock('@/lib/api/http', () => ({
  onSessionExpired: () => () => undefined,
}))

const mockedRestore = apiClient.restoreSession as jest.Mock

function renderGuard(initial = '/app') {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initial]}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route element={<div>PROTECTED</div>} path="app" />
          </Route>
          <Route element={<div>LOGIN</div>} path="connexion" />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('AuthGuard', () => {
  beforeEach(() => {
    mockedRestore.mockReset()
  })

  it('redirects unauthenticated users to the login page', async () => {
    mockedRestore.mockResolvedValue(null)
    renderGuard()

    await waitFor(() => expect(screen.getByText('LOGIN')).toBeInTheDocument())
    expect(screen.queryByText('PROTECTED')).not.toBeInTheDocument()
  })

  it('shows the protected content once authenticated', async () => {
    mockedRestore.mockResolvedValue({
      id: 'u1',
      fullName: 'Test',
      email: 't@t.fr',
      createdAt: '2026-01-01',
    })
    renderGuard()

    await waitFor(() =>
      expect(screen.getByText('PROTECTED')).toBeInTheDocument(),
    )
  })
})
