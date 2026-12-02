/**
 * Ownership helper — shared by every module that scopes records to the
 * authenticated user. The CV module (Phase 6) reuses this to guarantee
 * a user can only read or mutate their own CVs.
 */

import { ForbiddenException, Injectable } from '@nestjs/common'

@Injectable()
export class OwnershipGuard {
  /**
   * Throws ForbiddenException unless the record belongs to the user.
   * `ownerId` must come from the database record, never from the request.
   */
  assertOwnedBy(userId: string, ownerId: string): void {
    if (userId !== ownerId) {
      throw new ForbiddenException({
        code: 'FORBIDDEN',
        message: 'Vous n’avez pas accès à cette ressource.',
      })
    }
  }
}
