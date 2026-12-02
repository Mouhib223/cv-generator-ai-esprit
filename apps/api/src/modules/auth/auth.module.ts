import { Module } from '@nestjs/common'

/**
 * Auth module — shell only at this stage.
 *
 * TODO Phase 5: register / login / refresh / logout endpoints,
 * JWT access + refresh strategy, bcrypt password hashing,
 * RefreshToken persistence, guards and decorators
 * (@Public, @CurrentUser).
 */
@Module({
  providers: [],
  controllers: [],
})
export class AuthModule {}
