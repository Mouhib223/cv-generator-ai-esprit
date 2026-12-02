import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { createTestApp, resetDatabase } from './reset-database.js'

/**
 * Rate limiting e2e — runs in its own app instance so the in-memory
 * throttle windows start clean for this IP.
 *
 * Sets the strict limit (5/minute) BEFORE creating the app; all other
 * e2e suites run with a relaxed limit (see test/setup-env.cjs).
 */

// Stricter limit for this suite only — must be set before the app is
// created because the validated config is read at boot time.
process.env.AUTH_THROTTLE_LIMIT = '5'

describe('Auth rate limiting (e2e)', () => {
  let app: INestApplication

  beforeAll(async () => {
    await resetDatabase()
    app = await createTestApp()
  }, 60_000)

  afterAll(async () => {
    await app.close()
  })

  it('throttles the 6th login attempt within a minute', async () => {
    const payload = { email: 'victim@smartcv.dev', password: 'FauxMotdepasse1' }

    for (let attempt = 1; attempt <= 5; attempt++) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send(payload)
        .expect(401) // 5 legitimate failures
    }

    const sixth = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send(payload)
      .expect(429)

    expect(sixth.body.statusCode).toBe(429)
  })
})
