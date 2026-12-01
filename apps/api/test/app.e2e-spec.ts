import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from './../src/app.module.js'
import { configureApplication } from './../src/configure-application.js'

describe('AppController (e2e)', () => {
  let app: INestApplication

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleFixture.createNestApplication()
    configureApplication(app)
    await app.init()
  })

  it('/api/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok' })
  })

  it('/api/docs (GET)', () => {
    return request(app.getHttpServer()).get('/api/docs').expect(200)
  })

  it('allows the configured frontend origin', () => {
    return request(app.getHttpServer())
      .options('/api/health')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'GET')
      .expect('access-control-allow-origin', 'http://localhost:5173')
  })

  afterEach(async () => {
    await app.close()
  })
})
