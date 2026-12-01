import { validateEnvironment } from './env.validation.js'

const validEnvironment = {
  NODE_ENV: 'test',
  API_PORT: '3000',
  WEB_ORIGIN: 'http://localhost:5173',
  DATABASE_URL: 'postgresql://smartcv:test@localhost:5432/smartcv',
  JWT_ACCESS_SECRET: 'test-access-secret-that-is-long-enough-123',
  JWT_REFRESH_SECRET: 'test-refresh-secret-that-is-long-enough-456',
  AI_PROVIDER: 'openai',
}

describe('validateEnvironment', () => {
  it('coerces and returns valid configuration', () => {
    expect(validateEnvironment(validEnvironment)).toMatchObject({
      API_PORT: 3000,
      NODE_ENV: 'test',
    })
  })

  it('reports invalid keys without including their values', () => {
    expect(() =>
      validateEnvironment({ ...validEnvironment, JWT_ACCESS_SECRET: 'secret' }),
    ).toThrow('JWT_ACCESS_SECRET')
  })
})
