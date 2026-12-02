import {
  ValidationPipe,
  VersioningType,
  type INestApplication,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

/**
 * Central application configuration. Called once from main.ts after
 * NestFactory.create.
 */
export function configureApplication(app: INestApplication): void {
  const config = app.get(ConfigService)

  // ── API surface ────────────────────────────────────────────────────────
  app.setGlobalPrefix('api')
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
    // Routes can opt out with @Controller({ version: VERSION_NEUTRAL })
  })
  app.enableCors({
    origin: config.getOrThrow<string>('WEB_ORIGIN'),
    credentials: true,
  })

  // ── Global validation ──────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip unknown properties
      forbidNonWhitelisted: true, // 400 on unknown properties
      transform: true, // plain object -> DTO instance
      transformOptions: { enableImplicitConversion: true },
    }),
  )
}

/**
 * Builds and mounts the Swagger document with bearer auth and module tags.
 * The document is only exposed outside production.
 */
export function setupSwagger(app: INestApplication): void {
  const config = app.get(ConfigService)
  if (config.get<string>('NODE_ENV') === 'production') return

  const documentConfig = new DocumentBuilder()
    .setTitle('SmartCV AI API')
    .setDescription(
      'REST API for SmartCV AI. All error responses follow the ' +
        'ApiErrorResponseDto shape. Every JSON payload is validated by a ' +
        'class-validator DTO; unknown fields are rejected with 400.',
    )
    .setVersion('0.1.0')
    .setContact(
      'SmartCV AI',
      'https://github.com/Mouhib223/cv-generator-ai-esprit',
      '',
    )
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .addTag('health', 'Application and database health')
    .addTag('auth', 'Registration, login, refresh and logout')
    .addTag('users', 'Profile and account management')
    .addTag('cvs', 'CV and section management')
    .addTag('versions', 'Immutable CV version history')
    .addTag('ai', 'AI assistant proposals (anonymized server-side)')
    .addTag('export', 'PDF export')
    .build()

  const document = SwaggerModule.createDocument(app, documentConfig)

  SwaggerModule.setup('docs', app, document, {
    useGlobalPrefix: true,
    swaggerOptions: { persistAuthorization: true },
  })
}
