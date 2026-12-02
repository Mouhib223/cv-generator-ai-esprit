/**
 * CvService — business logic for CV and section management.
 *
 * Ownership rule: a user can only read or modify their own CVs.
 * When a CV is not found (or belongs to someone else), we always
 * return NOT_FOUND — never FORBIDDEN — to avoid leaking existence.
 */

import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../../prisma/prisma.service.js'
import { mapCvDetail, mapCvSummary } from './cv.mapper.js'
import type {
  BulkSaveCvDto,
  CreateCertificationDto,
  CreateCvDto,
  CreateEducationDto,
  CreateExperienceDto,
  CreateLanguageDto,
  CreateSkillDto,
  ListCvsQueryDto,
  ReorderDto,
  UpdateCertificationDto,
  UpdateCvDto,
  UpdateEducationDto,
  UpdateExperienceDto,
  UpdateLanguageDto,
  UpdateSkillDto,
  UpsertPersonalInfoDto,
} from './dto/cv.dto.js'
import type { Prisma } from '@prisma/client'

/** Parses "YYYY-MM" strings to Date; throws if invalid. */
function parseDate(raw: string | undefined | null): Date | null | undefined {
  if (raw === undefined) return undefined
  if (raw === null || raw.trim() === '') return null
  const d = new Date(raw + '-01')
  if (isNaN(d.getTime())) {
    throw new UnprocessableEntityException(
      `Format de date invalide : "${raw}". Utilisez AAAA-MM.`,
    )
  }
  return d
}

/** cv include clause reused across queries. */
const CV_INCLUDE = {
  personalInfo: true,
  experiences: true,
  educations: true,
  skills: true,
  languages: true,
  certifications: true,
} as const

@Injectable()
export class CvService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  // ── List ──────────────────────────────────────────────────────────────────

  async listCvs(userId: string, query: ListCvsQueryDto) {
    const page = query.page ?? 1
    const pageSize = query.pageSize ?? 20
    const sortBy = query.sortBy ?? 'updatedAt'
    const order = query.order ?? 'desc'

    const where: Prisma.CvWhereInput = { userId }
    if (query.search) {
      where.title = { contains: query.search, mode: 'insensitive' }
    }
    if (query.status) {
      where.status = query.status.toUpperCase() as Prisma.EnumCvStatusFilter
    }

    const orderBy: Prisma.CvOrderByWithRelationInput =
      sortBy === 'title'
        ? { title: order }
        : sortBy === 'createdAt'
          ? { createdAt: order }
          : { updatedAt: order }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.cv.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.cv.count({ where }),
    ])

    return {
      data: data.map(mapCvSummary),
      total,
      page,
      pageSize,
    }
  }

  // ── Get one ───────────────────────────────────────────────────────────────

  async getCv(userId: string, cvId: string) {
    const cv = await this.prisma.cv.findUnique({
      where: { id: cvId },
      include: CV_INCLUDE,
    })
    if (!cv || cv.userId !== userId) {
      throw new NotFoundException('CV introuvable.')
    }
    return mapCvDetail(cv)
  }

  // ── Create ────────────────────────────────────────────────────────────────

  async createCv(userId: string, dto: CreateCvDto) {
    const max = this.config.get<number>('MAX_CVS_PER_USER') ?? 20
    const count = await this.prisma.cv.count({ where: { userId } })
    if (count >= max) {
      throw new ForbiddenException(
        `Vous avez atteint la limite de ${max} CV. Supprimez-en un pour en créer un nouveau.`,
      )
    }

    const DEFAULT_CUSTOMIZATION = {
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

    const cv = await this.prisma.cv.create({
      data: {
        title: dto.title,
        template: ((dto.template ?? 'classic').toUpperCase() as 'CLASSIC' | 'MODERN' | 'MINIMAL'),
        customization: (dto.customization ?? DEFAULT_CUSTOMIZATION) as never,
        userId,
      },
      include: CV_INCLUDE,
    })
    return mapCvDetail(cv)
  }

  // ── Update ────────────────────────────────────────────────────────────────

  async updateCv(userId: string, cvId: string, dto: UpdateCvDto) {
    await this.assertOwnership(userId, cvId)
    const updateData: Record<string, unknown> = {}
    if (dto.title !== undefined) updateData.title = dto.title
    if (dto.template !== undefined) updateData.template = dto.template.toUpperCase()
    if (dto.status !== undefined) updateData.status = dto.status.toUpperCase()
    if (dto.customization !== undefined) updateData.customization = dto.customization
    const cv = await this.prisma.cv.update({
      where: { id: cvId },
      data: updateData as never,
      include: CV_INCLUDE,
    })
    return mapCvDetail(cv)
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  async deleteCv(userId: string, cvId: string) {
    await this.assertOwnership(userId, cvId)
    await this.prisma.cv.delete({ where: { id: cvId } })
  }

  // ── Duplicate ─────────────────────────────────────────────────────────────

  async duplicateCv(userId: string, cvId: string) {
    const max = this.config.get<number>('MAX_CVS_PER_USER') ?? 20
    const count = await this.prisma.cv.count({ where: { userId } })
    if (count >= max) {
      throw new ForbiddenException(
        `Vous avez atteint la limite de ${max} CV.`,
      )
    }

    const src = await this.prisma.cv.findUnique({
      where: { id: cvId },
      include: CV_INCLUDE,
    })
    if (!src || src.userId !== userId) {
      throw new NotFoundException('CV introuvable.')
    }

    const copy = await this.prisma.cv.create({
      data: {
        title: `Copie de ${src.title}`,
        template: src.template,
        status: 'DRAFT',
        customization: src.customization as Prisma.InputJsonValue,
        userId,
        ...(src.personalInfo
          ? {
              personalInfo: {
                create: {
                  fullName: src.personalInfo.fullName,
                  jobTitle: src.personalInfo.jobTitle,
                  summary: src.personalInfo.summary,
                  email: src.personalInfo.email,
                  phone: src.personalInfo.phone,
                  address: src.personalInfo.address,
                  linkedin: src.personalInfo.linkedin,
                  github: src.personalInfo.github,
                  website: src.personalInfo.website,
                  photoUrl: src.personalInfo.photoUrl,
                },
              },
            }
          : {}),
        experiences: {
          create: src.experiences.map((e) => ({
            company: e.company,
            role: e.role,
            location: e.location,
            startDate: e.startDate,
            endDate: e.endDate,
            current: e.current,
            description: e.description,
            order: e.order,
          })),
        },
        educations: {
          create: src.educations.map((e) => ({
            institution: e.institution,
            degree: e.degree,
            field: e.field,
            startDate: e.startDate,
            endDate: e.endDate,
            current: e.current,
            description: e.description,
            order: e.order,
          })),
        },
        skills: {
          create: src.skills.map((s) => ({
            name: s.name,
            level: s.level,
            category: s.category,
            order: s.order,
          })),
        },
        languages: {
          create: src.languages.map((l) => ({
            name: l.name,
            level: l.level,
            order: l.order,
          })),
        },
        certifications: {
          create: src.certifications.map((c) => ({
            name: c.name,
            issuer: c.issuer,
            date: c.date,
            url: c.url,
            order: c.order,
          })),
        },
      },
      include: CV_INCLUDE,
    })
    return mapCvDetail(copy)
  }

  // ── Personal info ─────────────────────────────────────────────────────────

  async upsertPersonalInfo(
    userId: string,
    cvId: string,
    dto: UpsertPersonalInfoDto,
  ) {
    await this.assertOwnership(userId, cvId)
    const pi = await this.prisma.personalInfo.upsert({
      where: { cvId },
      update: {
        fullName: dto.fullName,
        jobTitle: dto.jobTitle,
        summary: dto.summary ?? '',
        email: dto.email,
        phone: dto.phone ?? '',
        address: dto.address ?? '',
        linkedin: dto.linkedin ?? null,
        github: dto.github ?? null,
        website: dto.website ?? null,
      },
      create: {
        cvId,
        fullName: dto.fullName,
        jobTitle: dto.jobTitle,
        summary: dto.summary ?? '',
        email: dto.email,
        phone: dto.phone ?? '',
        address: dto.address ?? '',
        linkedin: dto.linkedin ?? null,
        github: dto.github ?? null,
        website: dto.website ?? null,
      },
    })
    await this.touchCv(cvId)
    return pi
  }

  // ── Experiences ───────────────────────────────────────────────────────────

  async createExperience(
    userId: string,
    cvId: string,
    dto: CreateExperienceDto,
  ) {
    await this.assertOwnership(userId, cvId)
    const maxOrder = await this.maxOrder(cvId, 'experience')
    const exp = await this.prisma.experience.create({
      data: {
        cvId,
        company: dto.company,
        role: dto.role,
        location: dto.location ?? '',
        startDate: parseDate(dto.startDate)!,
        endDate: parseDate(dto.endDate) ?? null,
        current: dto.current ?? false,
        description: dto.description ?? '',
        order: maxOrder + 1,
      },
    })
    await this.touchCv(cvId)
    return exp
  }

  async updateExperience(
    userId: string,
    cvId: string,
    expId: string,
    dto: UpdateExperienceDto,
  ) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, expId, 'experience')
    const exp = await this.prisma.experience.update({
      where: { id: expId },
      data: {
        ...(dto.company !== undefined ? { company: dto.company } : {}),
        ...(dto.role !== undefined ? { role: dto.role } : {}),
        ...(dto.location !== undefined ? { location: dto.location } : {}),
        ...(dto.startDate !== undefined
          ? { startDate: parseDate(dto.startDate)! }
          : {}),
        ...(dto.endDate !== undefined
          ? { endDate: parseDate(dto.endDate) ?? null }
          : {}),
        ...(dto.current !== undefined ? { current: dto.current } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
      },
    })
    await this.touchCv(cvId)
    return exp
  }

  async deleteExperience(userId: string, cvId: string, expId: string) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, expId, 'experience')
    await this.prisma.experience.delete({ where: { id: expId } })
    await this.touchCv(cvId)
  }

  async reorderExperiences(userId: string, cvId: string, dto: ReorderDto) {
    await this.assertOwnership(userId, cvId)
    await this.reorderSection(cvId, dto, 'experience')
    await this.touchCv(cvId)
  }

  // ── Educations ────────────────────────────────────────────────────────────

  async createEducation(
    userId: string,
    cvId: string,
    dto: CreateEducationDto,
  ) {
    await this.assertOwnership(userId, cvId)
    const maxOrder = await this.maxOrder(cvId, 'education')
    const edu = await this.prisma.education.create({
      data: {
        cvId,
        institution: dto.institution,
        degree: dto.degree,
        field: dto.field ?? '',
        startDate: parseDate(dto.startDate)!,
        endDate: parseDate(dto.endDate) ?? null,
        current: dto.current ?? false,
        description: dto.description ?? null,
        order: maxOrder + 1,
      },
    })
    await this.touchCv(cvId)
    return edu
  }

  async updateEducation(
    userId: string,
    cvId: string,
    eduId: string,
    dto: UpdateEducationDto,
  ) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, eduId, 'education')
    const edu = await this.prisma.education.update({
      where: { id: eduId },
      data: {
        ...(dto.institution !== undefined ? { institution: dto.institution } : {}),
        ...(dto.degree !== undefined ? { degree: dto.degree } : {}),
        ...(dto.field !== undefined ? { field: dto.field } : {}),
        ...(dto.startDate !== undefined
          ? { startDate: parseDate(dto.startDate)! }
          : {}),
        ...(dto.endDate !== undefined
          ? { endDate: parseDate(dto.endDate) ?? null }
          : {}),
        ...(dto.current !== undefined ? { current: dto.current } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
      },
    })
    await this.touchCv(cvId)
    return edu
  }

  async deleteEducation(userId: string, cvId: string, eduId: string) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, eduId, 'education')
    await this.prisma.education.delete({ where: { id: eduId } })
    await this.touchCv(cvId)
  }

  async reorderEducations(userId: string, cvId: string, dto: ReorderDto) {
    await this.assertOwnership(userId, cvId)
    await this.reorderSection(cvId, dto, 'education')
    await this.touchCv(cvId)
  }

  // ── Skills ────────────────────────────────────────────────────────────────

  async createSkill(userId: string, cvId: string, dto: CreateSkillDto) {
    await this.assertOwnership(userId, cvId)
    const maxOrder = await this.maxOrder(cvId, 'skill')
    const skill = await this.prisma.skill.create({
      data: {
        cvId,
        name: dto.name,
        level: ((dto.level ?? 'intermediate').toUpperCase() as never),
        category: ((dto.category ?? 'technical').toUpperCase() as never),
        order: maxOrder + 1,
      },
    })
    await this.touchCv(cvId)
    return skill
  }

  async updateSkill(
    userId: string,
    cvId: string,
    skillId: string,
    dto: UpdateSkillDto,
  ) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, skillId, 'skill')
    const skill = await this.prisma.skill.update({
      where: { id: skillId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.level !== undefined ? { level: dto.level.toUpperCase() as never } : {}),
        ...(dto.category !== undefined ? { category: dto.category.toUpperCase() as never } : {}),
      },
    })
    await this.touchCv(cvId)
    return skill
  }

  async deleteSkill(userId: string, cvId: string, skillId: string) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, skillId, 'skill')
    await this.prisma.skill.delete({ where: { id: skillId } })
    await this.touchCv(cvId)
  }

  async reorderSkills(userId: string, cvId: string, dto: ReorderDto) {
    await this.assertOwnership(userId, cvId)
    await this.reorderSection(cvId, dto, 'skill')
    await this.touchCv(cvId)
  }

  // ── Languages ─────────────────────────────────────────────────────────────

  async createLanguage(userId: string, cvId: string, dto: CreateLanguageDto) {
    await this.assertOwnership(userId, cvId)
    const maxOrder = await this.maxOrder(cvId, 'language')
    const lang = await this.prisma.language.create({
      data: { cvId, name: dto.name, level: dto.level, order: maxOrder + 1 },
    })
    await this.touchCv(cvId)
    return lang
  }

  async updateLanguage(
    userId: string,
    cvId: string,
    langId: string,
    dto: UpdateLanguageDto,
  ) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, langId, 'language')
    const lang = await this.prisma.language.update({
      where: { id: langId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.level !== undefined ? { level: dto.level } : {}),
      },
    })
    await this.touchCv(cvId)
    return lang
  }

  async deleteLanguage(userId: string, cvId: string, langId: string) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, langId, 'language')
    await this.prisma.language.delete({ where: { id: langId } })
    await this.touchCv(cvId)
  }

  // ── Certifications ────────────────────────────────────────────────────────

  async createCertification(
    userId: string,
    cvId: string,
    dto: CreateCertificationDto,
  ) {
    await this.assertOwnership(userId, cvId)
    const maxOrder = await this.maxOrder(cvId, 'certification')
    const cert = await this.prisma.certification.create({
      data: {
        cvId,
        name: dto.name,
        issuer: dto.issuer,
        date: parseDate(dto.date)!,
        url: dto.url ?? null,
        order: maxOrder + 1,
      },
    })
    await this.touchCv(cvId)
    return cert
  }

  async updateCertification(
    userId: string,
    cvId: string,
    certId: string,
    dto: UpdateCertificationDto,
  ) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, certId, 'certification')
    const cert = await this.prisma.certification.update({
      where: { id: certId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.issuer !== undefined ? { issuer: dto.issuer } : {}),
        ...(dto.date !== undefined ? { date: parseDate(dto.date)! } : {}),
        ...(dto.url !== undefined ? { url: dto.url ?? null } : {}),
      },
    })
    await this.touchCv(cvId)
    return cert
  }

  async deleteCertification(userId: string, cvId: string, certId: string) {
    await this.assertOwnership(userId, cvId)
    await this.assertSectionOwnership(cvId, certId, 'certification')
    await this.prisma.certification.delete({ where: { id: certId } })
    await this.touchCv(cvId)
  }

  // ── Bulk save (autosave transaction) ──────────────────────────────────────

  /**
   * Saves the entire CV in a single transaction: ideal for the editor
   * autosave. Replaces all sections with the submitted data.
   */
  async bulkSave(userId: string, cvId: string, dto: BulkSaveCvDto) {
    await this.assertOwnership(userId, cvId)

    await this.prisma.$transaction(async (tx) => {
      if (dto.meta) {
        const metaData: Record<string, unknown> = {}
        if (dto.meta.title) metaData.title = dto.meta.title
        if (dto.meta.template) metaData.template = dto.meta.template.toUpperCase()
        if (dto.meta.status) metaData.status = dto.meta.status.toUpperCase()
        if (dto.meta.customization) metaData.customization = dto.meta.customization
        await tx.cv.update({
          where: { id: cvId },
          data: metaData as never,
        })
      }

      if (dto.personalInfo) {
        await tx.personalInfo.upsert({
          where: { cvId },
          update: {
            fullName: dto.personalInfo.fullName,
            jobTitle: dto.personalInfo.jobTitle,
            summary: dto.personalInfo.summary ?? '',
            email: dto.personalInfo.email,
            phone: dto.personalInfo.phone ?? '',
            address: dto.personalInfo.address ?? '',
            linkedin: dto.personalInfo.linkedin ?? null,
            github: dto.personalInfo.github ?? null,
            website: dto.personalInfo.website ?? null,
          },
          create: {
            cvId,
            fullName: dto.personalInfo.fullName,
            jobTitle: dto.personalInfo.jobTitle,
            summary: dto.personalInfo.summary ?? '',
            email: dto.personalInfo.email,
            phone: dto.personalInfo.phone ?? '',
            address: dto.personalInfo.address ?? '',
            linkedin: dto.personalInfo.linkedin ?? null,
            github: dto.personalInfo.github ?? null,
            website: dto.personalInfo.website ?? null,
          },
        })
      }

      if (dto.experiences !== undefined) {
        await tx.experience.deleteMany({ where: { cvId } })
        if (dto.experiences.length > 0) {
          await tx.experience.createMany({
            data: dto.experiences.map((e, i) => ({
              cvId,
              company: e.company,
              role: e.role,
              location: e.location ?? '',
              startDate: parseDate(e.startDate)!,
              endDate: parseDate(e.endDate) ?? null,
              current: e.current ?? false,
              description: e.description ?? '',
              order: i,
            })),
          })
        }
      }

      if (dto.educations !== undefined) {
        await tx.education.deleteMany({ where: { cvId } })
        if (dto.educations.length > 0) {
          await tx.education.createMany({
            data: dto.educations.map((e, i) => ({
              cvId,
              institution: e.institution,
              degree: e.degree,
              field: e.field ?? '',
              startDate: parseDate(e.startDate)!,
              endDate: parseDate(e.endDate) ?? null,
              current: e.current ?? false,
              description: e.description ?? null,
              order: i,
            })),
          })
        }
      }

      if (dto.skills !== undefined) {
        await tx.skill.deleteMany({ where: { cvId } })
        if (dto.skills.length > 0) {
          await tx.skill.createMany({
            data: dto.skills.map((s, i) => ({
              cvId,
              name: s.name,
              level: ((s.level ?? 'intermediate').toUpperCase() as never),
              category: ((s.category ?? 'technical').toUpperCase() as never),
              order: i,
            })),
          })
        }
      }

      if (dto.languages !== undefined) {
        await tx.language.deleteMany({ where: { cvId } })
        if (dto.languages.length > 0) {
          await tx.language.createMany({
            data: dto.languages.map((l, i) => ({
              cvId,
              name: l.name,
              level: l.level,
              order: i,
            })),
          })
        }
      }

      if (dto.certifications !== undefined) {
        await tx.certification.deleteMany({ where: { cvId } })
        if (dto.certifications.length > 0) {
          await tx.certification.createMany({
            data: dto.certifications.map((c, i) => ({
              cvId,
              name: c.name,
              issuer: c.issuer,
              date: parseDate(c.date)!,
              url: c.url ?? null,
              order: i,
            })),
          })
        }
      }

      await tx.cv.update({
        where: { id: cvId },
        data: { updatedAt: new Date() },
      })
    })

    return this.getCv(userId, cvId)
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  /** Throws NOT_FOUND unless the cv belongs to the user. */
  private async assertOwnership(userId: string, cvId: string): Promise<void> {
    const cv = await this.prisma.cv.findUnique({
      where: { id: cvId },
      select: { userId: true },
    })
    if (!cv || cv.userId !== userId) {
      throw new NotFoundException('CV introuvable.')
    }
  }

  private async assertSectionOwnership(
    cvId: string,
    id: string,
    table: 'experience' | 'education' | 'skill' | 'language' | 'certification',
  ) {
    const sel = { where: { id }, select: { cvId: true } } as const

    const row =
      table === 'experience'
        ? await this.prisma.experience.findUnique(sel)
        : table === 'education'
          ? await this.prisma.education.findUnique(sel)
          : table === 'skill'
            ? await this.prisma.skill.findUnique(sel)
            : table === 'language'
              ? await this.prisma.language.findUnique(sel)
              : await this.prisma.certification.findUnique(sel)

    if (!row || row.cvId !== cvId) {
      throw new NotFoundException('Élément introuvable.')
    }
  }

  private async touchCv(cvId: string) {
    await this.prisma.cv.update({
      where: { id: cvId },
      data: { updatedAt: new Date() },
    })
  }

  private async maxOrder(
    cvId: string,
    table: 'experience' | 'education' | 'skill' | 'language' | 'certification',
  ): Promise<number> {
    // Using raw aggregate per table to avoid complex generics
    if (table === 'experience') {
      const r = await this.prisma.experience.aggregate({ where: { cvId }, _max: { order: true } })
      return r._max.order ?? -1
    } else if (table === 'education') {
      const r = await this.prisma.education.aggregate({ where: { cvId }, _max: { order: true } })
      return r._max.order ?? -1
    } else if (table === 'skill') {
      const r = await this.prisma.skill.aggregate({ where: { cvId }, _max: { order: true } })
      return r._max.order ?? -1
    } else if (table === 'language') {
      const r = await this.prisma.language.aggregate({ where: { cvId }, _max: { order: true } })
      return r._max.order ?? -1
    } else {
      const r = await this.prisma.certification.aggregate({ where: { cvId }, _max: { order: true } })
      return r._max.order ?? -1
    }
  }

  private async reorderSection(
    cvId: string,
    dto: ReorderDto,
    table: 'experience' | 'education' | 'skill' | 'language' | 'certification',
  ) {
    for (const item of dto.items) {
      if (table === 'experience') {
        await this.prisma.experience.update({ where: { id: item.id }, data: { order: item.order } })
      } else if (table === 'education') {
        await this.prisma.education.update({ where: { id: item.id }, data: { order: item.order } })
      } else if (table === 'skill') {
        await this.prisma.skill.update({ where: { id: item.id }, data: { order: item.order } })
      } else if (table === 'language') {
        await this.prisma.language.update({ where: { id: item.id }, data: { order: item.order } })
      } else {
        await this.prisma.certification.update({ where: { id: item.id }, data: { order: item.order } })
      }
    }
  }
}
