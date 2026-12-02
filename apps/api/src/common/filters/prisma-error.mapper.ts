/**
 * Maps Prisma client errors (PrismaClientKnownRequestError) to HTTP errors.
 * The mapped error carries a stable `code` used by the global filter.
 */

import { HttpException } from '@nestjs/common'

export interface MappedPrismaError {
  status: number
  code: string
  message: string
  details?: unknown
}

const MESSAGES: Record<string, (target: string) => MappedPrismaError> = {
  // Unique constraint violation
  P2002: (target) => ({
    status: 409,
    code: 'CONFLICT',
    message: `Cette valeur existe déjà : ${target || 'contrainte d’unicité'}.`,
  }),
  // Record not found
  P2025: () => ({
    status: 404,
    code: 'NOT_FOUND',
    message: 'La ressource demandée est introuvable.',
  }),
  // Foreign key constraint violation
  P2003: () => ({
    status: 409,
    code: 'CONFLICT',
    message: 'L’opération viole une relation entre des données existantes.',
  }),
}

export function mapPrismaError(
  prismaCode: string,
  meta?: Record<string, unknown>,
): MappedPrismaError {
  const mapper = MESSAGES[prismaCode]

  if (mapper) {
    const target = Array.isArray(meta?.target)
      ? (meta?.target as string[]).join(', ')
      : String(meta?.target ?? '')
    return mapper(target)
  }

  return {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'Une erreur de base de données est survenue.',
  }
}

/** Builds the HttpException from a mapped Prisma error shape. */
export function toHttpException(mapped: MappedPrismaError): HttpException {
  return new HttpException(
    {
      code: mapped.code,
      message: mapped.message,
      details: mapped.details,
    },
    mapped.status,
  )
}
