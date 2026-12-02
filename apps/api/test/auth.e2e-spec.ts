import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { createTestApp, resetDatabase } from './reset-database.js'

/**
 * Auth e2e — requires the throwaway test database (docker compose up -d db-test).
 */

const EMAIL = 'e2e@smartcv.dev'
const PASSWORD = 'Motdepasse1'

describe('Auth (e2e)', () => {
  let app: INestApplication

  beforeAll(async () => {
    await resetDatabase()
    app = await createTestApp()
  }, 60_000)

  afterAll(async () => {
    await app.close()
  })

  let accessToken = ''

  // ── Register ────────────────────────────────────────────────────────

  it('registers a new account and returns a token pair', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ fullName: 'E2E User', email: EMAIL, password: PASSWORD })
      .expect(201)

    expect(res.body.user).toMatchObject({
      email: EMAIL,
      fullName: 'E2E User',
    })
    expect(typeof res.body.accessToken).toBe('string')
    // Refresh cookie is httpOnly
    const setCookie = res.headers['set-cookie'] as unknown as string[]
    expect(setCookie?.[0]).toContain('smartcv_refresh=')
    expect(setCookie?.[0]).toContain('HttpOnly')
  })

  it('rejects weak passwords with a 400 and field details', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ fullName: 'Weak', email: 'weak@smartcv.dev', password: 'abc' })
      .expect(400)

    expect(res.body.code).toBe('VALIDATION_ERROR')
    expect(Array.isArray(res.body.details)).toBe(true)
  })

  it('rejects duplicate e-mails with a 409', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ fullName: 'Dup', email: EMAIL, password: PASSWORD })
      .expect(409)
  })

  // ── Login ───────────────────────────────────────────────────────────

  it('logs in with correct credentials', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(200)

    expect(res.body.user.email).toBe(EMAIL)
    accessToken = res.body.accessToken
  })

  it('normalizes the e-mail on login', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: '  E2E@smartcv.dev ', password: PASSWORD })
      .expect(200)
  })

  it('rejects a wrong password with a generic 401', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: 'FauxMotdepasse1' })
      .expect(401)

    expect(res.body.code).toBe('UNAUTHORIZED')
    expect(res.body.message).toBe('Identifiants incorrects.')
  })

  it('gives the same generic 401 for an unknown e-mail', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'inconnu@smartcv.dev', password: PASSWORD })
      .expect(401)

    expect(res.body.message).toBe('Identifiants incorrects.')
  })

  // ── Protected routes ────────────────────────────────────────────────

  it('returns the profile with a valid access token', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200)

    expect(res.body.email).toBe(EMAIL)
  })

  it('blocks protected routes without a token', async () => {
    await request(app.getHttpServer()).get('/api/v1/users/me').expect(401)
  })

  it('rejects an invalid token', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', 'Bearer not-a-jwt')
      .expect(401)
  })

  it('rejects a token signed with the wrong secret', async () => {
    const jwt = await import('jsonwebtoken')
    const forged = jwt.sign(
      { sub: 'user-1', email: EMAIL },
      'wrong-secret-wrong-secret-wrong-secret-32',
      { expiresIn: '5m' },
    )
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${forged}`)
      .expect(401)
  })

  it('rejects an expired access token', async () => {
    const jwt = await import('jsonwebtoken')
    const expired = jwt.sign(
      {
        sub: 'user-1',
        email: EMAIL,
        fullName: 'E2E',
        exp: Math.floor(Date.now() / 1000) - 10,
      },
      process.env.JWT_ACCESS_SECRET as string,
    )
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${expired}`)
      .expect(401)
  })

  // ── Refresh rotation ────────────────────────────────────────────────

  it('refreshes the session and rotates the cookie token', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(200)
    const oldCookie = login.headers['set-cookie']

    const first = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', oldCookie)
      .expect(200)
    expect(typeof first.body.accessToken).toBe('string')

    // The old cookie has been rotated away: using it again fails.
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', oldCookie)
      .expect(401)
  })

  it('rejects refresh without a cookie', async () => {
    await request(app.getHttpServer()).post('/api/v1/auth/refresh').expect(401)
  })

  // ── Profile / password / deletion ───────────────────────────────────

  it('updates the profile', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(200)

    const res = await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .send({ fullName: 'E2E Renamed' })
      .expect(200)

    expect(res.body.fullName).toBe('E2E Renamed')
  })

  it('changes the password and revokes sessions', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(200)
    const cookie = login.headers['set-cookie']
    const token = login.body.accessToken

    await request(app.getHttpServer())
      .patch('/api/v1/users/me/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: PASSWORD, newPassword: 'NouveauMotdepasse1' })
      .expect(200)

    // Old password no longer works
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(401)

    // The old refresh cookie has been revoked
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie)
      .expect(401)

    // New password works
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: 'NouveauMotdepasse1' })
      .expect(200)
  })

  it('deletes the account with cascade and clears the session', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: 'NouveauMotdepasse1' })
      .expect(200)

    await request(app.getHttpServer())
      .delete('/api/v1/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(204)

    // The e-mail is free again
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: EMAIL, password: 'NouveauMotdepasse1' })
      .expect(401)
  })

  // ── Logout ──────────────────────────────────────────────────────────

  it('logs out and revokes the refresh token', async () => {
    // Fresh account for logout
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Logout User',
        email: 'logout@smartcv.dev',
        password: PASSWORD,
      })
      .expect(201)

    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'logout@smartcv.dev', password: PASSWORD })
      .expect(200)
    const cookie = login.headers['set-cookie']

    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .expect(204)

    // The cookie can no longer refresh
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie)
      .expect(401)
  })
})
