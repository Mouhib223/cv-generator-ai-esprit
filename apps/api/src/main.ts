import { NestFactory } from '@nestjs/core'
import { ConfigService } from '@nestjs/config'
import helmet from 'helmet'
import express from 'express'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module.js'
import { configureApplication, setupSwagger } from './configure-application.js'
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js'
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js'

async function bootstrap() {
  // bodyParser: false — we register our own parsers with explicit size
  // limits below (Nest's default would otherwise parse unbounded bodies
  // before our middleware runs).
  const app = await NestFactory.create(AppModule, { bodyParser: false })

  // Refresh-token cookie support
  app.use(cookieParser())

  // Security headers
  app.use(
    helmet({
      // Allow the Swagger UI inline scripts to load in development
      contentSecurityPolicy:
        process.env.NODE_ENV === 'production' ? undefined : false,
    }),
  )

  // Request body size limits (NestJS uses express underneath)
  app.use(express.json({ limit: '10kb' }))
  app.use(express.urlencoded({ extended: true, limit: '10kb' }))

  configureApplication(app)
  setupSwagger(app)

  app.useGlobalFilters(new GlobalExceptionFilter())
  app.useGlobalInterceptors(new LoggingInterceptor())

  const config = app.get(ConfigService)
  const port = config.getOrThrow<number>('API_PORT')
  await app.listen(port)
  console.log(`SmartCV AI API listening on port ${port}`)
}

void bootstrap()
