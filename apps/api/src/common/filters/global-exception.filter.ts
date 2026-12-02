/**
 * GlobalExceptionFilter — every error leaving the API has the same shape:
 *
 * {
 *   "statusCode": number,
 *   "code": "STABLE_CODE",
 *   "message": "Human-readable message (French, safe for the UI)",
 *   "details": [...] | null,
 *   "timestamp": "ISO-8601",
 *   "path": "/api/v1/..."
 * }
 *
 * Rules:
 * - Prisma errors are mapped to 4xx/5xx via prisma-error.mapper.
 * - Unknown errors are logged with their technical cause (never with CV
 *   content) and returned as a generic 500 — no stack traces in production.
 */

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import type { Request, Response } from 'express'
import { mapPrismaError } from './prisma-error.mapper.js'

interface ApiErrorBody {
  statusCode: number
  code: string
  message: string
  details: unknown
  timestamp: string
  path: string
}

// Minimal shape of PrismaClientKnownRequestError, kept structural so the
// filter does not depend on generated client internals.
interface PrismaKnownError {
  code: string
  meta?: Record<string, unknown>
  clientVersion: string
}

function isPrismaKnownError(error: unknown): error is PrismaKnownError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string' &&
    (error as { code: string }).code.startsWith('P') &&
    'clientVersion' in error
  )
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('GlobalExceptionFilter')

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    const body = this.buildBody(exception, request.url)

    response.status(body.statusCode).json(body)
  }

  private buildBody(exception: unknown, path: string): ApiErrorBody {
    // 1. Prisma errors
    if (isPrismaKnownError(exception)) {
      const mapped = mapPrismaError(exception.code, exception.meta)
      this.logger.warn(
        `Prisma error ${exception.code} (v${exception.clientVersion}) on ${path}`,
      )
      return {
        statusCode: mapped.status,
        code: mapped.code,
        message: mapped.message,
        details: mapped.details ?? null,
        timestamp: new Date().toISOString(),
        path,
      }
    }

    // 2. Framework HttpExceptions (including validation errors)
    if (exception instanceof HttpException) {
      const status = exception.getStatus()
      const payload = exception.getResponse()
      const message =
        typeof payload === 'string'
          ? payload
          : this.extractMessage((payload as Record<string, unknown>) ?? {})
      const details =
        typeof payload === 'object' &&
        payload !== null &&
        Array.isArray((payload as Record<string, unknown>).message)
          ? (payload as { message: string[] }).message
          : null

      const code = this.codeForStatus(status)

      if (status >= 500) {
        this.logger.error(
          exception.message,
          process.env.NODE_ENV === 'production' ? undefined : exception.stack,
        )
      }

      return {
        statusCode: status,
        code,
        message,
        details,
        timestamp: new Date().toISOString(),
        path,
      }
    }

    // 3. Anything unexpected
    const name = exception instanceof Error ? exception.name : 'UnknownError'
    const message =
      exception instanceof Error ? exception.message : String(exception)
    const stack = exception instanceof Error ? exception.stack : undefined
    this.logger.error(
      `Unhandled ${name} on ${path}: ${message}`,
      process.env.NODE_ENV === 'production' ? undefined : stack,
    )

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_ERROR',
      message: 'Une erreur inattendue est survenue. Veuillez réessayer.',
      details: null,
      timestamp: new Date().toISOString(),
      path,
    }
  }

  private extractMessage(payload: Record<string, unknown>): string {
    const raw = payload.message
    if (typeof raw === 'string') return raw
    if (Array.isArray(raw) && typeof raw[0] === 'string') return raw[0]
    if (typeof payload.error === 'string') return payload.error
    return 'La requête est invalide.'
  }

  private codeForStatus(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'VALIDATION_ERROR'
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED'
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN'
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND'
      case HttpStatus.CONFLICT:
        return 'CONFLICT'
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'RATE_LIMITED'
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'SERVICE_UNAVAILABLE'
      default:
        return status >= 500 ? 'INTERNAL_ERROR' : 'HTTP_ERROR'
    }
  }
}

export type { ApiErrorBody }
