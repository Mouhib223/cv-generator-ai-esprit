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
  CreateCvPayload,
  CvDetail,
  CvSummary,
  LoginPayload,
  RegisterPayload,
  UpdateCvPayload,
  UpdateProfilePayload,
  User,
} from './types'

interface BackendUser {
  id: string
  fullName: string
  email: string
  createdAt: string
}

// Shape the backend returns for a list response
interface BackendCvList {
  data: CvSummary[]
  total: number
  page: number
  pageSize: number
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

  // ── CVs (Phase 6 — real API) ───────────────────────────────────────

  override async listCvs(): Promise<CvSummary[]> {
    const res = await apiJson<BackendCvList>('/cvs?pageSize=100')
    return res.data
  }

  override async getCv(id: string): Promise<CvDetail> {
    return apiJson<CvDetail>(`/cvs/${id}`)
  }

  override async createCv(payload: CreateCvPayload): Promise<CvDetail> {
    return apiJson<CvDetail>('/cvs', { method: 'POST', body: payload })
  }

  override async updateCv(
    id: string,
    payload: UpdateCvPayload,
  ): Promise<CvDetail> {
    // Use bulk-save for full editor saves; PATCH for quick metadata updates
    if (this.isBulkPayload(payload)) {
      return apiJson<CvDetail>(`/cvs/${id}/bulk-save`, {
        method: 'POST',
        body: this.toBulkPayload(payload),
      })
    }
    return apiJson<CvDetail>(`/cvs/${id}`, {
      method: 'PATCH',
      body: this.toMetaPayload(payload),
    })
  }

  override async deleteCv(id: string): Promise<void> {
    await apiJson<void>(`/cvs/${id}`, { method: 'DELETE' })
  }

  override async duplicateCv(id: string): Promise<CvDetail> {
    return apiJson<CvDetail>(`/cvs/${id}/duplicate`, { method: 'POST' })
  }

  // ── Helpers ────────────────────────────────────────────────────────

  /** True when the payload contains section data (autosave path). */
  private isBulkPayload(p: UpdateCvPayload): boolean {
    return !!(
      p.personalInfo ||
      p.experiences ||
      p.educations ||
      p.skills ||
      p.languages ||
      p.certifications
    )
  }

  private toBulkPayload(p: UpdateCvPayload) {
    return {
      meta:
        p.title || p.template || p.customization
          ? {
              title: p.title,
              template: p.template,
              customization: p.customization,
            }
          : undefined,
      personalInfo: p.personalInfo,
      experiences: p.experiences,
      educations: p.educations,
      skills: p.skills,
      languages: p.languages,
      certifications: p.certifications,
    }
  }

  private toMetaPayload(p: UpdateCvPayload) {
    return {
      ...(p.title !== undefined ? { title: p.title } : {}),
      ...(p.template !== undefined ? { template: p.template } : {}),
      ...(p.customization !== undefined
        ? { customization: p.customization }
        : {}),
    }
  }

  private mapUser(user: BackendUser): User {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      createdAt: user.createdAt,
    }
  }
}
