/* eslint-disable @typescript-eslint/no-explicit-any -- mocks need loose
   typing; behavior assertions stay strict. */
import { jest } from '@jest/globals'
import { ConflictException, UnauthorizedException } from '@nestjs/common'
import * as argon2 from 'argon2'
import { AuthService } from './auth.service.js'
import { generateRefreshToken, hashRefreshToken } from './tokens.js'

// ─── Fakes ───────────────────────────────────────────────────────────────────

const dbUser = {
  id: 'user-1',
  fullName: 'Camille Martin',
  email: 'camille@exemple.fr',
  passwordHash: await argon2.hash('Motdepasse1'),
  createdAt: new Date('2026-01-01T00:00:00Z'),
}

function makeService() {
  // Loosely-typed mocks keep the spec focused on behavior; the service
  // only needs the Prisma surface shape.
  const findUniqueUser: any = jest.fn()
  const createUser: any = jest.fn()
  const findRefresh: any = jest.fn()
  const createRefresh: any = jest.fn()
  const deleteRefresh: any = jest.fn()
  const deleteManyRefresh: any = jest.fn()

  const prisma = {
    user: { findUnique: findUniqueUser, create: createUser },
    refreshToken: {
      findUnique: findRefresh,
      create: createRefresh,
      delete: deleteRefresh,
      deleteMany: deleteManyRefresh,
    },
  }

  const jwt = { signAsync: jest.fn(() => Promise.resolve('access-token')) }
  const config = { getOrThrow: jest.fn(() => '7d') }

  const service = new AuthService(
    prisma as never,
    jwt as never,
    config as never,
  )
  return { service, prisma, jwt }
}

// ─── Tests ──────────────────────────────────────────────────────────────────

describe('AuthService', () => {
  it('registers a user with an argon2 hash of the password', async () => {
    const { service, prisma } = makeService()
    prisma.user.findUnique.mockResolvedValue(null)
    prisma.user.create.mockImplementation(async ({ data }: any) => ({
      ...dbUser,
      passwordHash: data.passwordHash,
    }))

    const result = await service.register({
      fullName: 'Camille Martin',
      email: 'Camille@Exemple.fr',
      password: 'Motdepasse1',
    })

    // E-mail normalized to lowercase
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'camille@exemple.fr' },
      select: { id: true },
    })

    // Stored hash verifies against the clear password
    const created = prisma.user.create.mock.calls[0][0] as {
      data: { passwordHash: string; email: string }
    }
    expect(created.data.email).toBe('camille@exemple.fr')
    await expect(
      argon2.verify(created.data.passwordHash, 'Motdepasse1'),
    ).resolves.toBe(true)

    expect(result.user.email).toBe('camille@exemple.fr')
    expect(result.accessToken).toBe('access-token')
    expect(typeof result.refreshToken).toBe('string')
    // A hashed refresh token is persisted
    expect(prisma.refreshToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'user-1',
          tokenHash: hashRefreshToken(result.refreshToken),
        }),
      }),
    )
  })

  it('rejects duplicate e-mails with a 409', async () => {
    const { service, prisma } = makeService()
    prisma.user.findUnique.mockResolvedValue({ id: 'existing' })

    await expect(
      service.register({
        fullName: 'X',
        email: 'taken@exemple.fr',
        password: 'Motdepasse1',
      }),
    ).rejects.toBeInstanceOf(ConflictException)
  })

  it('returns one generic error for unknown e-mail and wrong password', async () => {
    const { service, prisma } = makeService()

    // Unknown e-mail
    prisma.user.findUnique.mockResolvedValue(null)
    const unknown = await service
      .login({ email: 'inconnu@exemple.fr', password: 'Motdepasse1' })
      .catch((e) => e)
    expect(unknown).toBeInstanceOf(UnauthorizedException)

    // Wrong password
    prisma.user.findUnique.mockResolvedValue(dbUser)
    const wrong = await service
      .login({ email: 'camille@exemple.fr', password: 'Fauxmotdepasse1' })
      .catch((e) => e)
    expect(wrong).toBeInstanceOf(UnauthorizedException)

    // Identical generic message — no user enumeration
    const unknownResponse = unknown.getResponse() as { message: string }
    const wrongResponse = wrong.getResponse() as { message: string }
    expect(unknownResponse.message).toBe(wrongResponse.message)
  })

  it('issues tokens on successful login', async () => {
    const { service, prisma } = makeService()
    prisma.user.findUnique.mockResolvedValue(dbUser)

    const result = await service.login({
      email: 'camille@exemple.fr',
      password: 'Motdepasse1',
    })

    expect(result.user.id).toBe('user-1')
    expect(result.accessToken).toBe('access-token')
    expect(prisma.refreshToken.create).toHaveBeenCalledTimes(1)
  })

  it('rotates refresh tokens: the presented token is deleted, a new one created', async () => {
    const { service, prisma } = makeService()
    const oldToken = generateRefreshToken()

    prisma.refreshToken.findUnique.mockResolvedValue({
      tokenHash: hashRefreshToken(oldToken),
      userId: 'user-1',
      revokedAt: null,
      expiresAt: new Date(Date.now() + 3600_000),
      user: dbUser,
    })

    const result = await service.refresh(oldToken)

    // Old token revoked
    expect(prisma.refreshToken.delete).toHaveBeenCalledWith({
      where: { tokenHash: hashRefreshToken(oldToken) },
    })
    // New distinct token issued
    expect(result.refreshToken).not.toBe(oldToken)
    expect(prisma.refreshToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tokenHash: hashRefreshToken(result.refreshToken),
        }),
      }),
    )
  })

  it('rejects unknown, revoked and expired refresh tokens', async () => {
    const { service, prisma } = makeService()

    // Missing
    await expect(service.refresh(undefined)).rejects.toBeInstanceOf(
      UnauthorizedException,
    )

    // Unknown
    prisma.refreshToken.findUnique.mockResolvedValue(null)
    await expect(
      service.refresh(generateRefreshToken()),
    ).rejects.toBeInstanceOf(UnauthorizedException)

    // Revoked
    prisma.refreshToken.findUnique.mockResolvedValue({
      tokenHash: 'x',
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + 3600_000),
      user: dbUser,
    })
    await expect(
      service.refresh(generateRefreshToken()),
    ).rejects.toBeInstanceOf(UnauthorizedException)

    // Expired
    prisma.refreshToken.findUnique.mockResolvedValue({
      tokenHash: 'x',
      revokedAt: null,
      expiresAt: new Date(Date.now() - 1000),
      user: dbUser,
    })
    await expect(
      service.refresh(generateRefreshToken()),
    ).rejects.toBeInstanceOf(UnauthorizedException)
  })

  it('revokes only the presented session on logout (idempotent)', async () => {
    const { service, prisma } = makeService()
    prisma.refreshToken.delete.mockResolvedValue({})

    const token = generateRefreshToken()
    await service.logout(token)
    expect(prisma.refreshToken.delete).toHaveBeenCalledWith({
      where: { tokenHash: hashRefreshToken(token) },
    })

    // No cookie: no call, no crash
    await expect(service.logout(undefined)).resolves.toBeUndefined()
  })

  it('revokes every session of the user', async () => {
    const { service, prisma } = makeService()
    prisma.refreshToken.deleteMany.mockResolvedValue({ count: 3 })

    await service.revokeAllSessions('user-1')
    expect(prisma.refreshToken.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
    })
  })
})
