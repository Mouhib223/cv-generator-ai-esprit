import { createHash, randomBytes } from 'node:crypto'

/**
 * Refresh tokens are opaque 256-bit random values. Only their SHA-256
 * hash is stored in the database, so a database leak cannot be replayed
 * as valid sessions.
 */

export function generateRefreshToken(): string {
  return randomBytes(32).toString('base64url')
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}
