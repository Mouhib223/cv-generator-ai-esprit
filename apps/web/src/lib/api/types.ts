/**
 * Shared API types — used by the service layer and by feature hooks.
 * Keep all identifiers in English; UI strings live in feature components.
 */

// ─── Auth ───────────────────────────────────────────────────────────────────

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  fullName: string
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  user: User
}

// ─── User ────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  fullName: string
  email: string
  createdAt: string
}

export interface UpdateProfilePayload {
  fullName?: string
  email?: string
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

// ─── CV ──────────────────────────────────────────────────────────────────────

export type CvStatus = 'draft' | 'complete'

export interface CvSummary {
  id: string
  title: string
  template: CvTemplate
  status: CvStatus
  updatedAt: string
  createdAt: string
}

export type CvTemplate = 'classic' | 'modern' | 'minimal'

export interface CvPersonalInfo {
  fullName: string
  jobTitle: string
  email: string
  phone: string
  address: string
  linkedin?: string
  github?: string
  website?: string
  photoUrl?: string
}

export interface CvExperience {
  id: string
  company: string
  role: string
  location: string
  startDate: string
  endDate?: string
  current: boolean
  description: string
}

export interface CvEducation {
  id: string
  institution: string
  degree: string
  field: string
  startDate: string
  endDate?: string
  current: boolean
  description?: string
}

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'
export type SkillCategory = 'technical' | 'soft' | 'language' | 'tool' | 'other'

export interface CvSkill {
  id: string
  name: string
  level: SkillLevel
  category: SkillCategory
}

export interface CvLanguage {
  id: string
  name: string
  level: string
}

export interface CvCertification {
  id: string
  name: string
  issuer: string
  date: string
  url?: string
}

export interface CvCustomization {
  accentColor: string
  font: string
  spacing: 'compact' | 'normal' | 'relaxed'
  sectionOrder: string[]
  hiddenSections: string[]
}

export interface CvDetail {
  id: string
  title: string
  template: CvTemplate
  status: CvStatus
  updatedAt: string
  createdAt: string
  personalInfo: CvPersonalInfo
  summary: string
  experiences: CvExperience[]
  educations: CvEducation[]
  skills: CvSkill[]
  languages: CvLanguage[]
  certifications: CvCertification[]
  customization: CvCustomization
}

export interface CreateCvPayload {
  title: string
  template?: CvTemplate
}

export interface UpdateCvPayload {
  title?: string
  template?: CvTemplate
  personalInfo?: Partial<CvPersonalInfo>
  summary?: string
  experiences?: CvExperience[]
  educations?: CvEducation[]
  skills?: CvSkill[]
  languages?: CvLanguage[]
  certifications?: CvCertification[]
  customization?: Partial<CvCustomization>
}

// ─── Version ─────────────────────────────────────────────────────────────────

export interface CvVersion {
  id: string
  cvId: string
  label: string
  createdAt: string
  snapshot: CvDetail
}

// ─── AI ──────────────────────────────────────────────────────────────────────

export interface AiSummaryRequest {
  cvId: string
}

export interface AiSummaryResponse {
  summary: string
}

export interface AiSkillsSynthesisRequest {
  cvId: string
}

export interface AiSkillsSynthesisResponse {
  categories: { category: string; skills: string[] }[]
  keywords: string[]
}

export interface AiExperienceOptimizationRequest {
  cvId: string
  experienceId: string
}

export interface AiExperienceOptimizationResponse {
  optimizedDescription: string
}

// ─── Shared ──────────────────────────────────────────────────────────────────

export interface ApiError {
  message: string
  statusCode: number
  code?: string
  details?: unknown
  timestamp?: string
  path?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}
