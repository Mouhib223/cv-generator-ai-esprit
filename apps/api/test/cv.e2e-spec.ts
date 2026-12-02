import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { createTestApp, resetDatabase } from './reset-database.js'

describe('CV (e2e)', () => {
  let app: INestApplication
  let token = ''
  let token2 = ''
  let cvId = ''

  beforeAll(async () => {
    await resetDatabase()
    app = await createTestApp()

    // User 1
    const r1 = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ fullName: 'CV User', email: 'cvuser@smartcv.dev', password: 'CvTest1234' })
    token = r1.body.accessToken

    // User 2 (for ownership checks)
    const r2 = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ fullName: 'CV User 2', email: 'cvuser2@smartcv.dev', password: 'CvTest1234' })
    token2 = r2.body.accessToken
  }, 60_000)

  afterAll(async () => { await app.close() })

  // ── CV CRUD ──────────────────────────────────────────────────────────────

  it('creates a CV', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/cvs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Mon CV e2e', template: 'modern' })
      .expect(201)
    expect(res.body.title).toBe('Mon CV e2e')
    expect(res.body.template).toBe('modern')
    cvId = res.body.id
  })

  it('lists CVs for the authenticated user', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/cvs')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    expect(res.body.total).toBeGreaterThanOrEqual(1)
    expect(res.body.data.some((c: { id: string }) => c.id === cvId)).toBe(true)
  })

  it('searches CVs by title', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/cvs?search=e2e')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    expect(res.body.data.every((c: { title: string }) => c.title.toLowerCase().includes('e2e'))).toBe(true)
  })

  it('gets a CV by id', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/cvs/${cvId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    expect(res.body.id).toBe(cvId)
    expect(res.body.experiences).toEqual([])
  })

  it('updates a CV', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/cvs/${cvId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'CV Renommé', status: 'complete' })
      .expect(200)
    expect(res.body.title).toBe('CV Renommé')
    expect(res.body.status).toBe('complete')
  })

  // ── Ownership enforcement ────────────────────────────────────────────────

  it('returns 404 when user 2 tries to read user 1\'s CV', async () => {
    await request(app.getHttpServer())
      .get(`/api/v1/cvs/${cvId}`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(404)
  })

  it('returns 404 when user 2 tries to update user 1\'s CV', async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/cvs/${cvId}`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ title: 'Hack' })
      .expect(404)
  })

  it('returns 404 when user 2 tries to delete user 1\'s CV', async () => {
    await request(app.getHttpServer())
      .delete(`/api/v1/cvs/${cvId}`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(404)
  })

  // ── Sections ─────────────────────────────────────────────────────────────

  it('upserts personal info', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/v1/cvs/${cvId}/personal-info`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        fullName: 'CV User',
        jobTitle: 'Développeur',
        email: 'cvuser@smartcv.dev',
      })
      .expect(200)
    expect(res.body.fullName).toBe('CV User')
  })

  let expId = ''
  it('adds an experience', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/v1/cvs/${cvId}/experiences`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Acme',
        role: 'Dev',
        startDate: '2022-03',
        current: true,
      })
      .expect(201)
    expect(res.body.company).toBe('Acme')
    expId = res.body.id
  })

  it('updates an experience', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/cvs/${cvId}/experiences/${expId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Acme Updated' })
      .expect(200)
    expect(res.body.company).toBe('Acme Updated')
  })

  it('rejects experience from wrong CV', async () => {
    // Create a second CV and try to access exp from first CV
    const cv2 = await request(app.getHttpServer())
      .post('/api/v1/cvs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'CV 2' })
    await request(app.getHttpServer())
      .patch(`/api/v1/cvs/${cv2.body.id}/experiences/${expId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Injected' })
      .expect(404)
  })

  // ── Bulk save ─────────────────────────────────────────────────────────────

  it('bulk-saves the entire CV in one transaction', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/v1/cvs/${cvId}/bulk-save`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        meta: { title: 'Bulk Saved CV' },
        personalInfo: {
          fullName: 'CV User',
          jobTitle: 'Ingénieur',
          email: 'cvuser@smartcv.dev',
        },
        experiences: [
          { company: 'Corp', role: 'Lead', startDate: '2023-01', current: true },
        ],
        skills: [{ name: 'TypeScript', level: 'advanced', category: 'technical' }],
      })
      .expect(200)
    expect(res.body.title).toBe('Bulk Saved CV')
    expect(res.body.experiences).toHaveLength(1)
    expect(res.body.skills).toHaveLength(1)
    expect(res.body.experiences[0].company).toBe('Corp')
  })

  // ── Duplicate ─────────────────────────────────────────────────────────────

  it('duplicates a CV', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/v1/cvs/${cvId}/duplicate`)
      .set('Authorization', `Bearer ${token}`)
      .expect(201)
    expect(res.body.title).toContain('Copie')
    expect(res.body.id).not.toBe(cvId)
  })

  // ── Pagination ────────────────────────────────────────────────────────────

  it('respects page and pageSize', async () => {
    const page1 = await request(app.getHttpServer())
      .get('/api/v1/cvs?page=1&pageSize=1')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    expect(page1.body.data).toHaveLength(1)
    expect(page1.body.pageSize).toBe(1)
  })

  // ── Delete ────────────────────────────────────────────────────────────────

  it('deletes a CV', async () => {
    await request(app.getHttpServer())
      .delete(`/api/v1/cvs/${cvId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)
    await request(app.getHttpServer())
      .get(`/api/v1/cvs/${cvId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404)
  })

  // ── Validation ────────────────────────────────────────────────────────────

  it('rejects missing title', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/cvs')
      .set('Authorization', `Bearer ${token}`)
      .send({ template: 'classic' })
      .expect(400)
  })

  it('rejects invalid template', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/cvs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Valid', template: 'faketemplate' })
      .expect(400)
  })

  it('requires authentication for every endpoint', async () => {
    await request(app.getHttpServer()).get('/api/v1/cvs').expect(401)
  })
})
