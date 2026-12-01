import { NestFactory } from '@nestjs/core'
import { ConfigService } from '@nestjs/config'
import { AppModule } from './app.module.js'
import { configureApplication } from './configure-application.js'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  configureApplication(app)
  const config = app.get(ConfigService)
  await app.listen(config.getOrThrow<number>('API_PORT'))
}
void bootstrap()
