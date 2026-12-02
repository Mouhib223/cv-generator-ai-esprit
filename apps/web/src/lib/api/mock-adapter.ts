/**
 * MockApiAdapter — in-memory stub used during frontend development.
 *
 * ⚠️  TEMPORARY — this is NOT a real feature.
 * TODO Phase 5: replace with HttpApiAdapter for auth endpoints (login, register,
 *      logout, refreshToken, getProfile, updateProfile, changePassword, deleteAccount).
 * TODO Phase 6: replace with HttpApiAdapter for CV endpoints (listCvs, getCv,
 *      createCv, updateCv, deleteCv, duplicateCv, listVersions, createVersion,
 *      restoreVersion).
 * TODO Phase 7: replace with HttpApiAdapter for AI endpoints (generateSummary,
 *      synthesizeSkills, optimizeExperience).
 *
 * Data is stored in memory and reset on page reload.
 * Simulates realistic async latency so the UI loading states are exercised.
 */

import type { ApiAdapter } from './adapter'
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
  CvCustomization,
  CvDetail,
  CvSummary,
  CvVersion,
  LoginPayload,
  RegisterPayload,
  UpdateCvPayload,
  UpdateProfilePayload,
  User,
} from './types'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uuid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

function delay(ms = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const DEFAULT_CUSTOMIZATION: CvCustomization = {
  accentColor: '#176247',
  font: 'manrope',
  spacing: 'normal',
  sectionOrder: [
    'summary',
    'experiences',
    'educations',
    'skills',
    'languages',
    'certifications',
  ],
  hiddenSections: [],
}

function makeCvDetail(
  id: string,
  title: string,
  partial?: Partial<CvDetail>,
): CvDetail {
  const now = new Date().toISOString()
  return {
    id,
    title,
    template: 'classic',
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    personalInfo: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      address: '',
    },
    summary: '',
    experiences: [],
    educations: [],
    skills: [],
    languages: [],
    certifications: [],
    customization: { ...DEFAULT_CUSTOMIZATION },
    ...partial,
  }
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const SEED_USER: User = {
  id: 'user-seed',
  fullName: 'Camille Martin',
  email: 'camille@exemple.fr',
  createdAt: '2026-01-15T10:00:00Z',
}

const SEED_CVS: CvDetail[] = [
  makeCvDetail('cv-1', 'Mon CV principal', {
    template: 'classic',
    status: 'complete',
    createdAt: '2026-02-01T09:00:00Z',
    updatedAt: '2026-11-20T14:30:00Z',
    personalInfo: {
      fullName: 'Camille Martin',
      jobTitle: 'Cheffe de projet numérique',
      email: 'camille@exemple.fr',
      phone: '+33 6 12 34 56 78',
      address: 'Paris, France',
      linkedin: 'https://linkedin.com/in/camille',
    },
    summary:
      'Professionnelle du num\u00e9rique avec 5 ans d\u2019exp\u00e9rience en coordination d\u2019\u00e9quipes et livraison de produits accessibles.',
    experiences: [
      {
        id: 'exp-1',
        company: 'Atelier Numérique',
        role: 'Cheffe de projet',
        location: 'Paris',
        startDate: '2022-03',
        endDate: '2025-06',
        current: false,
        description:
          'Coordination d\u2019une \u00e9quipe de 8 personnes. Livraison de 3 produits accessibles en 24 mois.',
      },
    ],
    skills: [
      {
        id: 'sk-1',
        name: 'Gestion de projet',
        level: 'expert',
        category: 'soft',
      },
      { id: 'sk-2', name: 'Figma', level: 'advanced', category: 'tool' },
    ],
  }),
  makeCvDetail('cv-2', 'CV stage développeur', {
    template: 'modern',
    status: 'draft',
    createdAt: '2026-10-10T11:00:00Z',
    updatedAt: '2026-11-28T09:15:00Z',
  }),
]

// ─── State ────────────────────────────────────────────────────────────────────

let currentUser: User | null = null
let accessToken: string | null = null
const cvStore = new Map<string, CvDetail>(SEED_CVS.map((cv) => [cv.id, cv]))
const versionStore = new Map<string, CvVersion[]>()

// ─── Adapter implementation ───────────────────────────────────────────────────

export class MockApiAdapter implements ApiAdapter {
  // ── Auth ──────────────────────────────────────────────────────────────────

  async login(payload: LoginPayload): Promise<AuthResponse> {
    await delay()
    if (!payload.email || !payload.password) {
      throw new Error('Identifiants manquants.')
    }
    // Accept any credentials in mock — replace with real validation in Phase 5
    currentUser = { ...SEED_USER, email: payload.email }
    accessToken = 'mock-token-' + uuid()
    return { accessToken, user: currentUser }
  }

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    await delay()
    if (!payload.email || !payload.password || !payload.fullName) {
      throw new Error('Tous les champs sont requis.')
    }
    currentUser = {
      id: uuid(),
      fullName: payload.fullName,
      email: payload.email,
      createdAt: new Date().toISOString(),
    }
    accessToken = 'mock-token-' + uuid()
    return { accessToken, user: currentUser }
  }

  async logout(): Promise<void> {
    await delay(200)
    currentUser = null
    accessToken = null
  }

  async refreshToken(): Promise<{ accessToken: string }> {
    await delay(200)
    if (!accessToken) throw new Error('Non authentifié.')
    return { accessToken }
  }

  // ── User ──────────────────────────────────────────────────────────────────

  async getProfile(): Promise<User> {
    await delay(300)
    if (!currentUser) throw new Error('Non authentifié.')
    return { ...currentUser }
  }

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    await delay()
    if (!currentUser) throw new Error('Non authentifié.')
    currentUser = { ...currentUser, ...payload }
    return { ...currentUser }
  }

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await delay()
    if (!currentUser) throw new Error('Non authentifié.')
    void payload // TODO Phase 5: send to real API
  }

  async deleteAccount(): Promise<void> {
    await delay()
    currentUser = null
    accessToken = null
  }

  // ── CVs ───────────────────────────────────────────────────────────────────

  async listCvs(): Promise<CvSummary[]> {
    await delay()
    return Array.from(cvStore.values()).map(
      ({ id, title, template, status, updatedAt, createdAt }) => ({
        id,
        title,
        template,
        status,
        updatedAt,
        createdAt,
      }),
    )
  }

  async getCv(id: string): Promise<CvDetail> {
    await delay()
    const cv = cvStore.get(id)
    if (!cv) throw new Error('CV introuvable.')
    return { ...cv }
  }

  async createCv(payload: CreateCvPayload): Promise<CvDetail> {
    await delay()
    const id = uuid()
    const cv = makeCvDetail(id, payload.title, {
      template: payload.template ?? 'classic',
    })
    cvStore.set(id, cv)
    return { ...cv }
  }

  async updateCv(id: string, payload: UpdateCvPayload): Promise<CvDetail> {
    await delay(400)
    const existing = cvStore.get(id)
    if (!existing) throw new Error('CV introuvable.')
    const updated: CvDetail = {
      ...existing,
      ...payload,
      personalInfo: payload.personalInfo
        ? { ...existing.personalInfo, ...payload.personalInfo }
        : existing.personalInfo,
      customization: payload.customization
        ? { ...existing.customization, ...payload.customization }
        : existing.customization,
      updatedAt: new Date().toISOString(),
    }
    cvStore.set(id, updated)
    return { ...updated }
  }

  async deleteCv(id: string): Promise<void> {
    await delay()
    if (!cvStore.has(id)) throw new Error('CV introuvable.')
    cvStore.delete(id)
  }

  async duplicateCv(id: string): Promise<CvDetail> {
    await delay()
    const existing = cvStore.get(id)
    if (!existing) throw new Error('CV introuvable.')
    const newId = uuid()
    const copy = makeCvDetail(newId, `Copie de ${existing.title}`, {
      ...existing,
      id: newId,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    cvStore.set(newId, copy)
    return { ...copy }
  }

  // ── Versions ──────────────────────────────────────────────────────────────

  async listVersions(cvId: string): Promise<CvVersion[]> {
    await delay()
    return versionStore.get(cvId) ?? []
  }

  async createVersion(cvId: string, label: string): Promise<CvVersion> {
    await delay()
    const cv = cvStore.get(cvId)
    if (!cv) throw new Error('CV introuvable.')
    const version: CvVersion = {
      id: uuid(),
      cvId,
      label,
      createdAt: new Date().toISOString(),
      snapshot: { ...cv },
    }
    const existing = versionStore.get(cvId) ?? []
    versionStore.set(cvId, [version, ...existing])
    return version
  }

  async restoreVersion(cvId: string, versionId: string): Promise<CvDetail> {
    await delay()
    const versions = versionStore.get(cvId) ?? []
    const version = versions.find((v) => v.id === versionId)
    if (!version) throw new Error('Version introuvable.')
    const restored: CvDetail = {
      ...version.snapshot,
      updatedAt: new Date().toISOString(),
    }
    cvStore.set(cvId, restored)
    return { ...restored }
  }

  // ── AI ────────────────────────────────────────────────────────────────────

  async generateSummary(req: AiSummaryRequest): Promise<AiSummaryResponse> {
    await delay(1800)
    void req // TODO Phase 7: replace with real API call
    return {
      summary:
        'Professionnel(le) polyvalent(e) avec une expertise avérée dans la conduite de projets complexes. Reconnu(e) pour sa capacité à fédérer des équipes pluridisciplinaires et à livrer des résultats mesurables. Orienté(e) vers l\u2019amélioration continue et l\u2019innovation responsable.',
    }
  }

  async synthesizeSkills(
    req: AiSkillsSynthesisRequest,
  ): Promise<AiSkillsSynthesisResponse> {
    await delay(1800)
    void req // TODO Phase 7: replace with real API call
    return {
      categories: [
        {
          category: 'Compétences techniques',
          skills: ['Gestion de projet', 'Figma', 'SQL'],
        },
        {
          category: 'Compétences comportementales',
          skills: ['Communication', 'Leadership', 'Résolution de problèmes'],
        },
      ],
      keywords: [
        'product management',
        'UX',
        'agile',
        'données',
        'accessibilité',
      ],
    }
  }

  async optimizeExperience(
    req: AiExperienceOptimizationRequest,
  ): Promise<AiExperienceOptimizationResponse> {
    await delay(1800)
    void req // TODO Phase 7: replace with real API call
    return {
      optimizedDescription:
        'Coordonné une équipe de 8 collaborateurs pour la livraison de 3 produits numériques accessibles en 24 mois, en respectant les délais et les budgets définis. Introduit des rituels agiles ayant réduit le temps de mise en production de 30 %.',
    }
  }
}
