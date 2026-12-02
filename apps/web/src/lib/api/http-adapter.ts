/**
 * HttpApiAdapter — talks to the real NestJS API for authentication and
 * user management.
 *
 * CV, version and AI methods are still inherited from MockApiAdapter
 * (in-memory) until their backend endpoints land:
 *   TODO Phase 6: CV endpoints (listCvs, getCv, createCv, updateCv,
 *                 deleteCv, duplicateCv, listVersions, createVersion,
 *                 restoreVersion).
 *   TODO Phase 7: AI endpoints (generateSummary, synthesizeSkills,
 *                 optimizeExperience).
 *
 * Auth strategy: access token in memory (token-store), refresh token in
 * an httpOnly cookie; apiFetch performs a single silent refresh on 401.
 */

import { MockApiAdapter } from './mock-adapter'
import { apiJson, refreshTokens } from './http'
import { setAccessToken, clearAccessToken } from './token-store'
import type {
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from './types'

interface BackendUser {
  id: string
  fullName: string
  email: string
  createdAt: string
}

export class HttpApiAdapter extends MockApiAdapter {
  // ── Auth ───────────────────────────────────────────────────────────

  override async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await apiJson<{ user: BackendUser; accessToken: string }>(
      '/auth/login',
      { method: 'POST', body: payload },
    )
    setAccessToken(res.accessToken)
    return {
      accessToken: res.accessToken,
      user: this.mapUser(res.user),
    }
  }

  override async register(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await apiJson<{ user: BackendUser; accessToken: string }>(
      '/auth/register',
      { method: 'POST', body: payload },
    )
    setAccessToken(res.accessToken)
    return {
      accessToken: res.accessToken,
      user: this.mapUser(res.user),
    }
  }

  override async logout(): Promise<void> {
    await apiJson<void>('/auth/logout', { method: 'POST' }).catch(() => {
      // Logout is idempotent; network errors still clear local state.
    })
    clearAccessToken()
  }

  override async restoreSession(): Promise<User | null> {
    const ok = await refreshTokens()
    if (!ok) return null
    const res = await apiJson<BackendUser>('/users/me')
    return this.mapUser(res)
  }

  // ── User ───────────────────────────────────────────────────────────

  override async getProfile(): Promise<User> {
    const res = await apiJson<BackendUser>('/users/me')
    return this.mapUser(res)
  }

  override async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const res = await apiJson<BackendUser>('/users/me', {
      method: 'PATCH',
      body: payload,
    })
    return this.mapUser(res)
  }

  override async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await apiJson<{ revokedSessions: number }>('/users/me/password', {
      method: 'PATCH',
      body: payload,
    })
    // All sessions (including the refresh cookie) are revoked server-side.
    clearAccessToken()
  }

  override async deleteAccount(): Promise<void> {
    await apiJson<void>('/users/me', { method: 'DELETE' })
    clearAccessToken()
  }

  // ── Helpers ────────────────────────────────────────────────────────

  private mapUser(user: BackendUser): User {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      createdAt: user.createdAt,
    }
  }
}
