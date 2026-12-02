/**
 * cv.mapper.ts — converts Prisma model instances to plain API response
 * objects. Keeping this in one place means we never accidentally expose
 * internal Prisma fields (createdAt on join tables, etc.).
 */

import type {
  Cv,
  PersonalInfo,
  Experience,
  Education,
  Skill,
  Language,
  Certification,
} from '@prisma/client'

type DbCvWithRelations = Cv & {
  personalInfo: PersonalInfo | null
  experiences: Experience[]
  educations: Education[]
  skills: Skill[]
  languages: Language[]
  certifications: Certification[]
}

function formatDate(d: Date | null | undefined): string | null {
  if (!d) return null
  // Store as YYYY-MM from client, return as YYYY-MM-DD from Prisma DateTime
  const iso = d.toISOString()
  return iso.slice(0, 7) // "YYYY-MM"
}

export function mapCvSummary(cv: Cv) {
  return {
    id: cv.id,
    title: cv.title,
    template: cv.template.toLowerCase(),
    status: cv.status.toLowerCase(),
    createdAt: cv.createdAt.toISOString(),
    updatedAt: cv.updatedAt.toISOString(),
  }
}

export function mapCvDetail(cv: DbCvWithRelations) {
  return {
    id: cv.id,
    title: cv.title,
    template: cv.template.toLowerCase(),
    status: cv.status.toLowerCase(),
    customization: cv.customization,
    createdAt: cv.createdAt.toISOString(),
    updatedAt: cv.updatedAt.toISOString(),
    personalInfo: cv.personalInfo
      ? {
          id: cv.personalInfo.id,
          fullName: cv.personalInfo.fullName,
          jobTitle: cv.personalInfo.jobTitle,
          summary: cv.personalInfo.summary,
          email: cv.personalInfo.email,
          phone: cv.personalInfo.phone,
          address: cv.personalInfo.address,
          linkedin: cv.personalInfo.linkedin,
          github: cv.personalInfo.github,
          website: cv.personalInfo.website,
          photoUrl: cv.personalInfo.photoUrl,
        }
      : null,
    experiences: cv.experiences
      .sort((a, b) => a.order - b.order)
      .map((e) => ({
        id: e.id,
        company: e.company,
        role: e.role,
        location: e.location,
        startDate: formatDate(e.startDate),
        endDate: formatDate(e.endDate),
        current: e.current,
        description: e.description,
        order: e.order,
      })),
    educations: cv.educations
      .sort((a, b) => a.order - b.order)
      .map((e) => ({
        id: e.id,
        institution: e.institution,
        degree: e.degree,
        field: e.field,
        startDate: formatDate(e.startDate),
        endDate: formatDate(e.endDate),
        current: e.current,
        description: e.description,
        order: e.order,
      })),
    skills: cv.skills
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        id: s.id,
        name: s.name,
        level: s.level.toLowerCase(),
        category: s.category.toLowerCase(),
        order: s.order,
      })),
    languages: cv.languages
      .sort((a, b) => a.order - b.order)
      .map((l) => ({
        id: l.id,
        name: l.name,
        level: l.level,
        order: l.order,
      })),
    certifications: cv.certifications
      .sort((a, b) => a.order - b.order)
      .map((c) => ({
        id: c.id,
        name: c.name,
        issuer: c.issuer,
        date: formatDate(c.date),
        url: c.url,
        order: c.order,
      })),
  }
}
