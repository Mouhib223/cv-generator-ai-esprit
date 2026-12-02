import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import type { AuthenticatedUser } from '../../../common/decorators/current-user.decorator.js'

export interface JwtPayload {
  sub: string
  email: string
  fullName: string
}

/**
 * Validates an access token from the Authorization header.
 * Returns the authenticated user object that the @CurrentUser decorator
 * exposes to route handlers.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    })
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    if (!payload.sub) {
      throw new UnauthorizedException()
    }
    return {
      id: payload.sub,
      email: payload.email,
      fullName: payload.fullName,
    }
  }
}
