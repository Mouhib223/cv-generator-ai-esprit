import { ValidationPipe, type INestApplication } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

export function configureApplication(app: INestApplication): void {
  const config = app.get(ConfigService)

  app.setGlobalPrefix('api')
  app.enableCors({
    origin: config.getOrThrow<string>('WEB_ORIGIN'),
    credentials: true,
  })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )

  const documentConfig = new DocumentBuilder()
    .setTitle('SmartCV AI API')
    .setDescription('REST API for SmartCV AI')
    .setVersion('0.1.0')
    .build()
  const document = SwaggerModule.createDocument(app, documentConfig)

  SwaggerModule.setup('docs', app, document, { useGlobalPrefix: true })
}
