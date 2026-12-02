/**
 * Zod schemas for CV forms — shared between form validation and TypeScript types.
 * Keep all field names in English; label strings live in components.
 */

import { z } from 'zod'

// ─── Auth ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Saisissez une adresse e-mail valide.'),
  password: z.string().min(1, 'Le mot de passe est requis.'),
})

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(2, 'Le nom doit contenir au moins 2 caractères.')
      .max(100, 'Le nom est trop long.'),
    email: z.string().email('Saisissez une adresse e-mail valide.'),
    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Les mots de passe ne correspondent pas.',
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>

// ─── Settings ────────────────────────────────────────────────────────────────

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères.'),
  email: z.string().email('Saisissez une adresse e-mail valide.'),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Le mot de passe actuel est requis.'),
    newPassword: z
      .string()
      .min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères.'),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'Les mots de passe ne correspondent pas.',
  })

export type ProfileFormValues = z.infer<typeof profileSchema>
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>

// ─── CV Personal Info ─────────────────────────────────────────────────────────

export const personalInfoSchema = z.object({
  fullName: z.string().min(1, 'Le nom est requis.').max(100),
  jobTitle: z.string().min(1, 'Le titre est requis.').max(100),
  email: z.string().email('Adresse e-mail invalide.'),
  phone: z.string().max(30).optional().or(z.literal('')),
  address: z.string().max(200).optional().or(z.literal('')),
  linkedin: z
    .string()
    .url('URL LinkedIn invalide.')
    .optional()
    .or(z.literal('')),
  github: z.string().url('URL GitHub invalide.').optional().or(z.literal('')),
  website: z.string().url('URL du site invalide.').optional().or(z.literal('')),
})

export type PersonalInfoFormValues = z.infer<typeof personalInfoSchema>

// ─── Experience ───────────────────────────────────────────────────────────────

export const experienceSchema = z.object({
  company: z.string().min(1, "L'entreprise est requise.").max(100),
  role: z.string().min(1, 'Le poste est requis.').max(100),
  location: z.string().max(100).optional().or(z.literal('')),
  startDate: z.string().min(1, 'La date de début est requise.'),
  endDate: z.string().optional().or(z.literal('')),
  current: z.boolean(),
  description: z.string().max(2000).optional().or(z.literal('')),
})

export type ExperienceFormValues = z.infer<typeof experienceSchema>

// ─── Education ────────────────────────────────────────────────────────────────

export const educationSchema = z.object({
  institution: z.string().min(1, "L'établissement est requis.").max(100),
  degree: z.string().min(1, 'Le diplôme est requis.').max(100),
  field: z.string().max(100).optional().or(z.literal('')),
  startDate: z.string().min(1, 'La date de début est requise.'),
  endDate: z.string().optional().or(z.literal('')),
  current: z.boolean(),
  description: z.string().max(1000).optional().or(z.literal('')),
})

export type EducationFormValues = z.infer<typeof educationSchema>

// ─── Skill ────────────────────────────────────────────────────────────────────

export const skillSchema = z.object({
  name: z.string().min(1, 'Le nom est requis.').max(80),
  level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  category: z.enum(['technical', 'soft', 'language', 'tool', 'other']),
})

export type SkillFormValues = z.infer<typeof skillSchema>

// ─── Language ─────────────────────────────────────────────────────────────────

export const languageSchema = z.object({
  name: z.string().min(1, 'La langue est requise.').max(60),
  level: z.string().min(1, 'Le niveau est requis.').max(60),
})

export type LanguageFormValues = z.infer<typeof languageSchema>

// ─── Certification ────────────────────────────────────────────────────────────

export const certificationSchema = z.object({
  name: z.string().min(1, 'Le nom est requis.').max(100),
  issuer: z.string().min(1, "L'organisme est requis.").max(100),
  date: z.string().min(1, 'La date est requise.'),
  url: z.string().url('URL invalide.').optional().or(z.literal('')),
})

export type CertificationFormValues = z.infer<typeof certificationSchema>

// ─── Create CV ────────────────────────────────────────────────────────────────

export const createCvSchema = z.object({
  title: z
    .string()
    .min(1, 'Le titre est requis.')
    .max(80, 'Le titre est trop long.'),
  template: z.enum(['classic', 'modern', 'minimal']),
})

export type CreateCvFormValues = z.infer<typeof createCvSchema>
