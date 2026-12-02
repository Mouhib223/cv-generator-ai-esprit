import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { validateEnvironment } from './config/env.validation.js'
import { PrismaModule } from './prisma/prisma.module.js'
import { RequestIdMiddleware } from './common/middleware/request-id.middleware.js'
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
    PrismaModule,
    HealthModule,
    // Feature module shells — implemented in Phases 5 to 11.
    AuthModule,
    UsersModule,
    CvModule,
    VersionsModule,
    AiModule,
    ExportModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*')
  }
}
