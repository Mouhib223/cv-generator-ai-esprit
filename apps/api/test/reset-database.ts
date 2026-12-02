/**
 * Test helper: resets the test database between e2e tests.
 * Deletes rows in foreign-key-safe order. Truncate would be faster but
 * Prisma does not expose it; for the test dataset sizes this is fine.
 */

import { PrismaClient } from '@prisma/client'

export async function resetDatabase(): Promise<void> {
  const prisma = new PrismaClient()
  try {
    // Children first, then parents.
    await prisma.cvVersion.deleteMany()
    await prisma.certification.deleteMany()
    await prisma.language.deleteMany()
    await prisma.skill.deleteMany()
    await prisma.education.deleteMany()
    await prisma.experience.deleteMany()
    await prisma.personalInfo.deleteMany()
    await prisma.cv.deleteMany()
    await prisma.aiUsage.deleteMany()
    await prisma.refreshToken.deleteMany()
    await prisma.user.deleteMany()
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * Creates the testing application with the global configuration applied
 * (prefix, versioning, CORS) but WITHOUT the production-only pieces that
 * would interfere (Swagger UI route, helmet, body limit).
 */
export async function createTestApp(): Promise<
  import('@nestjs/common').INestApplication
> {
  const { Test } = await import('@nestjs/testing')
  const { AppModule } = await import('../src/app.module.js')
  const { configureApplication, setupSwagger } =
    await import('../src/configure-application.js')
  const { GlobalExceptionFilter } =
    await import('../src/common/filters/global-exception.filter.js')
  const express = (await import('express')).default
  const cookieParser = (await import('cookie-parser')).default

  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile()

  const app = moduleFixture.createNestApplication()
  app.use(express.json({ limit: '10kb' }))
  app.use(express.urlencoded({ extended: true, limit: '10kb' }))
  app.use(cookieParser())
  configureApplication(app)
  setupSwagger(app) // exposes /api/docs-json for the e2e contract test
  app.useGlobalFilters(new GlobalExceptionFilter())
  await app.init()
  return app
}
