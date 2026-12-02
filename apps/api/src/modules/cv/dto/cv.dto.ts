/**
 * CV-level DTOs — create, update, list query, response shapes.
 * All dates are ISO-8601 strings on the wire; Prisma stores DateTime.
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform, Type } from 'class-transformer'
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator'

// ─── Enums ────────────────────────────────────────────────────────────────────

export const CV_TEMPLATES = ['classic', 'modern', 'minimal'] as const
export type CvTemplateDto = (typeof CV_TEMPLATES)[number]

export const CV_STATUSES = ['draft', 'complete'] as const
export type CvStatusDto = (typeof CV_STATUSES)[number]

export const SKILL_LEVELS = [
  'beginner',
  'intermediate',
  'advanced',
  'expert',
] as const

export const SKILL_CATEGORIES = [
  'technical',
  'soft',
  'language',
  'tool',
  'other',
] as const

// ─── CV ───────────────────────────────────────────────────────────────────────

export class CreateCvDto {
  @ApiProperty({ example: 'Mon CV principal' })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  title!: string

  @ApiPropertyOptional({ enum: CV_TEMPLATES, default: 'classic' })
  @IsOptional()
  @IsIn(CV_TEMPLATES)
  template?: CvTemplateDto

  @ApiPropertyOptional({ example: {} })
  @IsOptional()
  @IsObject()
  customization?: Record<string, unknown>
}

export class UpdateCvDto {
  @ApiPropertyOptional({ example: 'Mon CV renommé' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  title?: string

  @ApiPropertyOptional({ enum: CV_TEMPLATES })
  @IsOptional()
  @IsIn(CV_TEMPLATES)
  template?: CvTemplateDto

  @ApiPropertyOptional({ enum: CV_STATUSES })
  @IsOptional()
  @IsIn(CV_STATUSES)
  status?: CvStatusDto

  @ApiPropertyOptional({ example: { accentColor: '#176247' } })
  @IsOptional()
  @IsObject()
  customization?: Record<string, unknown>
}

export class ListCvsQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  page?: number

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number

  @ApiPropertyOptional({ example: 'Mon CV' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string

  @ApiPropertyOptional({ enum: CV_STATUSES })
  @IsOptional()
  @IsIn(CV_STATUSES)
  status?: CvStatusDto

  @ApiPropertyOptional({
    enum: ['updatedAt', 'createdAt', 'title'],
    default: 'updatedAt',
  })
  @IsOptional()
  @IsIn(['updatedAt', 'createdAt', 'title'])
  sortBy?: 'updatedAt' | 'createdAt' | 'title'

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc'
}

// ─── Personal Info ─────────────────────────────────────────────────────────────

export class UpsertPersonalInfoDto {
  @ApiProperty({ example: 'Camille Martin' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  fullName!: string

  @ApiProperty({ example: 'Développeur·euse full-stack' })
  @IsString()
  @MaxLength(100)
  jobTitle!: string

  @ApiProperty({ example: 'camille@exemple.fr' })
  @IsString()
  @MaxLength(254)
  email!: string

  @ApiPropertyOptional({ example: '+33 6 12 34 56 78' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string

  @ApiPropertyOptional({ example: 'Paris, France' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string

  @ApiPropertyOptional({ example: 'Développeur passionné.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  summary?: string

  @ApiPropertyOptional({ example: 'https://linkedin.com/in/camille' })
  @IsOptional()
  @ValidateIf((o: UpsertPersonalInfoDto) => Boolean(o.linkedin))
  @IsUrl()
  @MaxLength(300)
  linkedin?: string

  @ApiPropertyOptional({ example: 'https://github.com/camille' })
  @IsOptional()
  @ValidateIf((o: UpsertPersonalInfoDto) => Boolean(o.github))
  @IsUrl()
  @MaxLength(300)
  github?: string

  @ApiPropertyOptional({ example: 'https://camille.dev' })
  @IsOptional()
  @ValidateIf((o: UpsertPersonalInfoDto) => Boolean(o.website))
  @IsUrl()
  @MaxLength(300)
  website?: string
}

// ─── Experience ───────────────────────────────────────────────────────────────

export class CreateExperienceDto {
  @ApiProperty({ example: 'Acme Corp' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  company!: string

  @ApiProperty({ example: 'Développeur·euse full-stack' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  role!: string

  @ApiPropertyOptional({ example: 'Paris' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  location?: string

  @ApiProperty({ example: '2022-03' })
  @IsString()
  @MinLength(1)
  startDate!: string

  @ApiPropertyOptional({ example: '2025-06' })
  @IsOptional()
  @IsString()
  endDate?: string

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  current?: boolean

  @ApiPropertyOptional({ example: 'Led a team of 8.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string
}

export class UpdateExperienceDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  company?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  role?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  location?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  startDate?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  endDate?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  current?: boolean

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string
}

// ─── Education ────────────────────────────────────────────────────────────────

export class CreateEducationDto {
  @ApiProperty({ example: 'ESPRIT' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  institution!: string

  @ApiProperty({ example: 'Diplôme d\'ingénieur' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  degree!: string

  @ApiPropertyOptional({ example: 'Génie logiciel' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  field?: string

  @ApiProperty({ example: '2023-09' })
  @IsString()
  @MinLength(1)
  startDate!: string

  @ApiPropertyOptional({ example: '2026-06' })
  @IsOptional()
  @IsString()
  endDate?: string

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  current?: boolean

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string
}

export class UpdateEducationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  institution?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  degree?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  field?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  startDate?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  endDate?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  current?: boolean

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string
}

// ─── Skill ────────────────────────────────────────────────────────────────────

export class CreateSkillDto {
  @ApiProperty({ example: 'React' })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name!: string

  @ApiPropertyOptional({ enum: SKILL_LEVELS, default: 'intermediate' })
  @IsOptional()
  @IsIn(SKILL_LEVELS)
  level?: (typeof SKILL_LEVELS)[number]

  @ApiPropertyOptional({ enum: SKILL_CATEGORIES, default: 'technical' })
  @IsOptional()
  @IsIn(SKILL_CATEGORIES)
  category?: (typeof SKILL_CATEGORIES)[number]
}

export class UpdateSkillDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name?: string

  @ApiPropertyOptional({ enum: SKILL_LEVELS })
  @IsOptional()
  @IsIn(SKILL_LEVELS)
  level?: (typeof SKILL_LEVELS)[number]

  @ApiPropertyOptional({ enum: SKILL_CATEGORIES })
  @IsOptional()
  @IsIn(SKILL_CATEGORIES)
  category?: (typeof SKILL_CATEGORIES)[number]
}

// ─── Language ─────────────────────────────────────────────────────────────────

export class CreateLanguageDto {
  @ApiProperty({ example: 'Anglais' })
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  name!: string

  @ApiProperty({ example: 'C1 · Courant' })
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  level!: string
}

export class UpdateLanguageDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  name?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  level?: string
}

// ─── Certification ────────────────────────────────────────────────────────────

export class CreateCertificationDto {
  @ApiProperty({ example: 'AWS Solutions Architect' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string

  @ApiProperty({ example: 'Amazon Web Services' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  issuer!: string

  @ApiProperty({ example: '2025-04' })
  @IsString()
  @MinLength(1)
  date!: string

  @ApiPropertyOptional({ example: 'https://aws.amazon.com/verify/...' })
  @IsOptional()
  @ValidateIf((o: CreateCertificationDto) => Boolean(o.url))
  @IsUrl()
  @MaxLength(300)
  url?: string
}

export class UpdateCertificationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  issuer?: string

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  date?: string

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((o: UpdateCertificationDto) => Boolean(o.url))
  @IsUrl()
  @MaxLength(300)
  url?: string
}

// ─── Reorder ──────────────────────────────────────────────────────────────────

export class ReorderItemDto {
  @ApiProperty({ example: 'clg3xyz' })
  @IsString()
  id!: string

  @ApiProperty({ example: 0 })
  @IsInt()
  @Min(0)
  order!: number
}

export class ReorderDto {
  @ApiProperty({ type: [ReorderItemDto] })
  @ValidateNested({ each: true })
  @Type(() => ReorderItemDto)
  items!: ReorderItemDto[]
}

// ─── Bulk save ────────────────────────────────────────────────────────────────

export class BulkSaveCvDto {
  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateCvDto)
  meta?: UpdateCvDto

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => UpsertPersonalInfoDto)
  personalInfo?: UpsertPersonalInfoDto

  @ApiPropertyOptional({ type: [CreateExperienceDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateExperienceDto)
  experiences?: CreateExperienceDto[]

  @ApiPropertyOptional({ type: [CreateEducationDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateEducationDto)
  educations?: CreateEducationDto[]

  @ApiPropertyOptional({ type: [CreateSkillDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateSkillDto)
  skills?: CreateSkillDto[]

  @ApiPropertyOptional({ type: [CreateLanguageDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateLanguageDto)
  languages?: CreateLanguageDto[]

  @ApiPropertyOptional({ type: [CreateCertificationDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateCertificationDto)
  certifications?: CreateCertificationDto[]
}
