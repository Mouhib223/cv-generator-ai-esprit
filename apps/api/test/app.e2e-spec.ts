import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { createTestApp, resetDatabase } from './reset-database.js'

/**
 * E2E suite — requires the throwaway test database:
 *   docker compose up -d db-test
 *   npm run prisma:deploy (with DATABASE_URL pointing at smartcv_test)
 */

describe('API (e2e)', () => {
  let app: INestApplication

  beforeAll(async () => {
    await resetDatabase()
    app = await createTestApp()
  }, 30000)

  afterAll(async () => {
    await app.close()
  })

  describe('GET /api/health', () => {
    it('reports application and database health', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/health')
        .expect(200)

      expect(res.body).toMatchObject({
        status: 'ok',
        database: 'up',
      })
      expect(typeof res.body.uptimeSeconds).toBe('number')
    })

    it('echoes a request id in the response headers', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/health')
        .set('x-request-id', 'test-req-42')
        .expect(200)

      expect(res.headers['x-request-id']).toBe('test-req-42')
    })
  })

  describe('Swagger', () => {
    it('serves the OpenAPI document', async () => {
      await request(app.getHttpServer())
        .get('/api/docs-json')
        .expect(200)
        .expect((res) => {
          expect(res.body.openapi).toBeDefined()
        })
    })
  })

  describe('Global exception filter', () => {
    it('formats unknown routes with the canonical error shape', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/does-not-exist')
        .expect(404)

      expect(res.body).toMatchObject({
        statusCode: 404,
        code: 'NOT_FOUND',
      })
      expect(typeof res.body.message).toBe('string')
      expect(typeof res.body.timestamp).toBe('string')
      expect(typeof res.body.path).toBe('string')
    })
  })

  describe('CORS', () => {
    it('allows the configured frontend origin', async () => {
      await request(app.getHttpServer())
        .options('/api/health')
        .set('Origin', 'http://localhost:5173')
        .set('Access-Control-Request-Method', 'GET')
        .expect('access-control-allow-origin', 'http://localhost:5173')
    })
  })
})
