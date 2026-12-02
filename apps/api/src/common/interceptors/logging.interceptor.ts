/**
 * LoggingInterceptor — emits one structured line per request:
 * method, path, status and duration. Request bodies, responses and query
 * strings are deliberately NOT logged: they can carry CV content or
 * personal data.
 */

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common'
import type { Request, Response } from 'express'
import { tap, type Observable } from 'rxjs'

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP')

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>()
    const res = context.switchToHttp().getResponse<Response>()
    const start = Date.now()

    return next.handle().pipe(
      tap({
        next: () => {
          const durationMs = Date.now() - start
          this.logger.log(
            `${req.method} ${req.originalUrl?.split('?')[0]} ${res.statusCode} ${durationMs}ms`,
          )
        },
        error: () => {
          const durationMs = Date.now() - start
          this.logger.warn(
            `${req.method} ${req.originalUrl?.split('?')[0]} failed after ${durationMs}ms`,
          )
        },
      }),
    )
  }
}
