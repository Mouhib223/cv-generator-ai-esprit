import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import * as argon2 from 'argon2'
import { PrismaService } from '../../prisma/prisma.service.js'
import { ChangePasswordDto, UpdateProfileDto } from './dto/users.dto.js'

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    })
    return this.toPublicUser(user)
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const data: { fullName?: string; email?: string } = {}

    if (dto.fullName !== undefined) {
      data.fullName = dto.fullName.trim()
    }
    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase()
      const existing = await this.prisma.user.findUnique({
        where: { email },
        select: { id: true },
      })
      if (existing && existing.id !== userId) {
        throw new ConflictException({
          code: 'CONFLICT',
          message: 'Cette adresse e-mail est déjà utilisée.',
        })
      }
      data.email = email
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data,
    })
    return this.toPublicUser(user)
  }

  /**
   * Changes the password after verifying the current one, and returns the
   * number of sessions revoked (the caller must tell the client to
   * re-authenticate).
   */
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    })

    const valid = await argon2
      .verify(user.passwordHash, dto.currentPassword)
      .catch(() => false)

    if (!valid) {
      throw new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Le mot de passe actuel est incorrect.',
      })
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new ConflictException({
        code: 'CONFLICT',
        message: 'Le nouveau mot de passe doit être différent de l’actuel.',
      })
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await argon2.hash(dto.newPassword) },
    })

    // Revoke every refresh token: password change invalidates sessions.
    const revoked = await this.prisma.refreshToken.deleteMany({
      where: { userId },
    })

    return { revokedSessions: revoked.count }
  }

  async deleteAccount(userId: string) {
    // RefreshToken, Cv and all owned rows cascade from the user.
    await this.prisma.user.delete({ where: { id: userId } })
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
