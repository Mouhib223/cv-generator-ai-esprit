import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import * as argon2 from 'argon2'
import { PrismaService } from '../../prisma/prisma.service.js'
import { LoginDto, RegisterDto } from './dto/auth.dto.js'
import { generateRefreshToken, hashRefreshToken } from './tokens.js'

/**
 * Auth service — registration, login, refresh-token rotation, logout.
 *
 * Security rules enforced here:
 * - argon2id password hashing, never logged in clear text;
 * - login failures return one generic message (no user enumeration);
 * - refresh tokens are 256-bit random values, stored hashed, rotated at
 *   every use and revoked on logout and password change.
 */

const INVALID_CREDENTIALS = 'Identifiants incorrects.'

export interface SessionTokens {
  accessToken: string
  refreshToken: string
  refreshTokenExpiresAt: Date
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  // ── Registration ──────────────────────────────────────────────────────

  async register(dto: RegisterDto) {
    const email = this.normalizeEmail(dto.email)

    const existing = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    })
    if (existing) {
      throw new ConflictException({
        code: 'CONFLICT',
        message: 'Cette adresse e-mail est déjà utilisée.',
      })
    }

    const passwordHash = await argon2.hash(dto.password)

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        email,
        passwordHash,
      },
    })

    const tokens = await this.issueTokens(user.id, user.email, user.fullName)
    return { user: this.toPublicUser(user), ...tokens }
  }

  // ── Login ─────────────────────────────────────────────────────────────

  async login(dto: LoginDto) {
    const email = this.normalizeEmail(dto.email)

    const user = await this.prisma.user.findUnique({
      where: { email },
    })

    // Same generic error for unknown e-mail and wrong password, and a
    // dummy hash comparison when the user does not exist, to keep
    // response times comparable (no user enumeration).
    const hash = user?.passwordHash ?? (await DUMMY_HASH)
    const valid = await argon2.verify(hash, dto.password).catch(() => false)

    if (!user || !valid) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: INVALID_CREDENTIALS,
      })
    }

    const tokens = await this.issueTokens(user.id, user.email, user.fullName)
    return { user: this.toPublicUser(user), ...tokens }
  }

  // ── Refresh (rotation) ────────────────────────────────────────────────

  /**
   * Exchanges a valid, non-revoked refresh token for a new token pair.
   * The presented token is always revoked — rotation means a stolen
   * token stops working at the next legitimate refresh.
   */
  async refresh(presentedToken: string | undefined) {
    if (!presentedToken) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Aucune session active. Reconnectez-vous.',
      })
    }

    const tokenHash = hashRefreshToken(presentedToken)

    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    })

    const expired = record ? record.expiresAt <= new Date() : false
    const revoked = Boolean(record?.revokedAt)

    if (!record || expired || revoked || !record.user) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Session expirée ou invalide. Reconnectez-vous.',
      })
    }

    // Revoke the presented token, issue a fresh pair.
    await this.prisma.refreshToken.delete({
      where: { tokenHash },
    })

    const tokens = await this.issueTokens(
      record.user.id,
      record.user.email,
      record.user.fullName,
    )
    return { user: this.toPublicUser(record.user), ...tokens }
  }

  // ── Logout ───────────────────────────────────────────────────────────

  async logout(presentedToken: string | undefined) {
    if (!presentedToken) return

    await this.prisma.refreshToken
      .delete({
        where: { tokenHash: hashRefreshToken(presentedToken) },
      })
      .catch(() => {
        // Already deleted or unknown: logout is idempotent.
      })
  }

  /** Revokes every active session of a user (password change). */
  async revokeAllSessions(userId: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    })
  }

  // ── Session restoration (silent refresh) ──────────────────────────────

  async validateRefreshAndGetUser(presentedToken: string) {
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashRefreshToken(presentedToken) },
      include: { user: true },
    })

    if (
      !record ||
      record.revokedAt ||
      record.expiresAt <= new Date() ||
      !record.user
    ) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Session expirée ou invalide.',
      })
    }

    return this.toPublicUser(record.user)
  }

  // ── Helpers ───────────────────────────────────────────────────────────

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase()
  }

  private async issueTokens(
    userId: string,
    email: string,
    fullName: string,
  ): Promise<SessionTokens> {
    const accessToken = await this.jwt.signAsync({
      sub: userId,
      email,
      fullName,
    })

    const refreshToken = generateRefreshToken()
    const ttlMs = this.parseDuration(
      this.config.getOrThrow<string>('JWT_REFRESH_TTL'),
    )
    const refreshTokenExpiresAt = new Date(Date.now() + ttlMs)

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: hashRefreshToken(refreshToken),
        userId,
        expiresAt: refreshTokenExpiresAt,
      },
    })

    return { accessToken, refreshToken, refreshTokenExpiresAt }
  }

  private parseDuration(input: string): number {
    // Accepts "15m", "7d", "3600" (seconds), "30s"
    const match = /^(\d+)(ms|s|m|h|d)?$/.exec(input.trim())
    if (!match) return 7 * 24 * 3600 * 1000
    const value = Number(match[1])
    const unit = (match[2] ?? 's') as 'ms' | 's' | 'm' | 'h' | 'd'
    const multipliers: Record<string, number> = {
      ms: 1,
      s: 1000,
      m: 60_000,
      h: 3_600_000,
      d: 86_400_000,
    }
    return value * multipliers[unit]
  }

  private toPublicUser(user: {
    id: string
    fullName: string
    email: string
    createdAt: Date
  }) {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    }
  }
}

// Pre-computed argon2 hash of a throwaway value: used to equalize timing
// when the login e-mail does not exist (no user enumeration).
const DUMMY_HASH = argon2.hash('timing-equalizer-2f8d1a7c-not-a-real-password')
