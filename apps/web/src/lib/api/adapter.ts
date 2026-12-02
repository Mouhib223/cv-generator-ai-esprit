/**
 * ApiAdapter — the interface that every backend adapter must implement.
 * The UI only depends on this interface, never on the concrete adapter.
 * Phase 5 (authentication) and Phase 6 (CV management) replace
 * MockApiAdapter with HttpApiAdapter backed by the real NestJS API.
 */

import type {
  AiExperienceOptimizationRequest,
  AiExperienceOptimizationResponse,
  AiSkillsSynthesisRequest,
  AiSkillsSynthesisResponse,
  AiSummaryRequest,
  AiSummaryResponse,
  AuthResponse,
  ChangePasswordPayload,
  CreateCvPayload,
  CvDetail,
  CvSummary,
  CvVersion,
  LoginPayload,
  RegisterPayload,
  UpdateCvPayload,
  UpdateProfilePayload,
  User,
} from './types'

export interface ApiAdapter {
  // Auth
  login(payload: LoginPayload): Promise<AuthResponse>
  register(payload: RegisterPayload): Promise<AuthResponse>
  logout(): Promise<void>
  refreshToken(): Promise<{ accessToken: string }>

  // User
  getProfile(): Promise<User>
  updateProfile(payload: UpdateProfilePayload): Promise<User>
  changePassword(payload: ChangePasswordPayload): Promise<void>
  deleteAccount(): Promise<void>

  // CVs
  listCvs(): Promise<CvSummary[]>
  getCv(id: string): Promise<CvDetail>
  createCv(payload: CreateCvPayload): Promise<CvDetail>
  updateCv(id: string, payload: UpdateCvPayload): Promise<CvDetail>
  deleteCv(id: string): Promise<void>
  duplicateCv(id: string): Promise<CvDetail>

  // Versions
  listVersions(cvId: string): Promise<CvVersion[]>
  createVersion(cvId: string, label: string): Promise<CvVersion>
  restoreVersion(cvId: string, versionId: string): Promise<CvDetail>

  // AI
  generateSummary(request: AiSummaryRequest): Promise<AiSummaryResponse>
  synthesizeSkills(
    request: AiSkillsSynthesisRequest,
  ): Promise<AiSkillsSynthesisResponse>
  optimizeExperience(
    request: AiExperienceOptimizationRequest,
  ): Promise<AiExperienceOptimizationResponse>
}
