/**
 * Development seed: one demo user with one sample CV.
 * Run with: npm run prisma:seed (workspace @smartcv/api)
 *
 * The demo password is hashed with Node's scrypt (same scheme Phase 5
 * auth will verify against): "demo1234".
 */

import { PrismaClient } from '@prisma/client'
import { randomBytes, scryptSync } from 'node:crypto'

const prisma = new PrismaClient()

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `scrypt$${salt}$${hash}`
}

async function main() {
  console.log('Seeding development data…')

  // Idempotent: wipe demo data first
  const existing = await prisma.user.findUnique({
    where: { email: 'demo@smartcv.dev' },
  })
  if (existing) {
    await prisma.user.delete({ where: { id: existing.id } })
  }

  const demoUser = await prisma.user.create({
    data: {
      fullName: 'Utilisateur Demo',
      email: 'demo@smartcv.dev',
      passwordHash: hashPassword('demo1234'),
    },
  })

  const cv = await prisma.cv.create({
    data: {
      title: 'Mon CV de démonstration',
      template: 'CLASSIC',
      status: 'COMPLETE',
      customization: {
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
      },
      userId: demoUser.id,
      personalInfo: {
        create: {
          fullName: 'Utilisateur Demo',
          jobTitle: 'Développeur·euse full-stack',
          summary:
            'Développeur full-stack passionné, en cours de formation à l’ESPRIT.',
          email: 'demo@smartcv.dev',
          phone: '',
          address: 'Tunis, Tunisie',
        },
      },
      experiences: {
        create: [
          {
            company: 'ESPRIT Projects',
            role: 'Développeur full-stack',
            location: 'Tunis',
            startDate: new Date('2024-09-01'),
            current: true,
            description:
              'Développement d’une application web complète (React, NestJS, PostgreSQL).',
            order: 0,
          },
        ],
      },
      educations: {
        create: [
          {
            institution: 'ESPRIT',
            degree: 'Diplôme d’ingénieur informatique',
            field: 'Génie logiciel',
            startDate: new Date('2023-09-01'),
            current: true,
            order: 0,
          },
        ],
      },
      skills: {
        create: [
          { name: 'React', level: 'ADVANCED', category: 'TECHNICAL', order: 0 },
          {
            name: 'NestJS',
            level: 'INTERMEDIATE',
            category: 'TECHNICAL',
            order: 1,
          },
          {
            name: 'PostgreSQL',
            level: 'INTERMEDIATE',
            category: 'TECHNICAL',
            order: 2,
          },
          {
            name: 'Travail d’équipe',
            level: 'ADVANCED',
            category: 'SOFT',
            order: 3,
          },
        ],
      },
      languages: {
        create: [
          { name: 'Français', level: 'Courant (C2)', order: 0 },
          { name: 'Anglais', level: 'Technique (B2)', order: 1 },
        ],
      },
    },
  })

  // One initial version snapshot
  await prisma.cvVersion.create({
    data: {
      cvId: cv.id,
      label: 'Version initiale',
      snapshot: {
        title: cv.title,
        template: cv.template,
        personalInfo: { fullName: 'Utilisateur Demo' },
        note: 'Snapshot créé par le seed (développement).',
      },
    },
  })

  console.log('Seed complete:')
  console.log('  user:  demo@smartcv.dev / demo1234')
  console.log(`  cv:    ${cv.id} (${cv.title})`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
