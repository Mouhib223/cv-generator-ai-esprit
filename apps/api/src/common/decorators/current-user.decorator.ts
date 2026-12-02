import { createParamDecorator, type ExecutionContext } from '@nestjs/common'
import type { Request } from 'express'

export interface AuthenticatedUser {
  id: string
  email: string
  fullName: string
}

/**
 * Injects the authenticated user (from the validated JWT payload)
 * into the handler. Use the id with the ownership helper — never
 * trust a user id coming from the request body.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<Request>()
    return request.user as AuthenticatedUser
  },
)
