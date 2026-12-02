import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { Request } from 'express'

/**
 * Stricter per-route rate limit for authentication endpoints.
 * The limit comes from AUTH_THROTTLE_LIMIT (default 5 per minute per IP),
 * so tests can raise it while production keeps the strict value.
 *
 * The global ThrottlerGuard (THROTTLE_LIMIT/min) still applies on top.
 */

interface HitWindow {
  count: number
  resetAt: number
}

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private readonly windows = new Map<string, HitWindow>()

  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>()
    const route = context.getClass().name + ':' + context.getHandler().name
    const key = `${request.ip ?? 'unknown'}|${route}`

    const limit = this.config.get<number>('AUTH_THROTTLE_LIMIT') ?? 5
    const ttlMs = 60_000
    const now = Date.now()

    const window = this.windows.get(key)

    if (!window || window.resetAt <= now) {
      this.windows.set(key, { count: 1, resetAt: now + ttlMs })
      return true
    }

    window.count += 1

    if (window.count > limit) {
      throw new HttpException(
        {
          code: 'RATE_LIMITED',
          message: 'Trop de tentatives. Réessayez dans une minute.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      )
    }

    return true
  }
}
