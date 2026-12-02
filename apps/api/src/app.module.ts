import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { validateEnvironment } from './config/env.validation.js'
import { PrismaModule } from './prisma/prisma.module.js'
import { RequestIdMiddleware } from './common/middleware/request-id.middleware.js'
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js'
import { HealthModule } from './modules/health/health.module.js'
import { AuthModule } from './modules/auth/auth.module.js'
import { UsersModule } from './modules/users/users.module.js'
import { CvModule } from './modules/cv/cv.module.js'
import { VersionsModule } from './modules/versions/versions.module.js'
import { AiModule } from './modules/ai/ai.module.js'
import { ExportModule } from './modules/export/export.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../../.env',
      validate: validateEnvironment,
    }),
    // Global rate limiting: 100 requests / minute / IP by default.
    // Auth endpoints apply stricter per-route limits.
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.getOrThrow<number>('THROTTLE_TTL'),
          limit: config.getOrThrow<number>('THROTTLE_LIMIT'),
        },
      ],
    }),
    PrismaModule,
    HealthModule,
    AuthModule,
    UsersModule,
    CvModule,
    VersionsModule,
    AiModule,
    ExportModule,
  ],
  providers: [
    // Order matters: throttle first (cheap, protects from floods),
    // then JWT authentication.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*')
  }
}
