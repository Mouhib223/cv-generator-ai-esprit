import { z } from 'zod'

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  WEB_ORIGIN: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('7d'),
  THROTTLE_TTL: z.coerce.number().int().min(1).default(60_000),
  THROTTLE_LIMIT: z.coerce.number().int().min(1).default(100),
  AUTH_THROTTLE_LIMIT: z.coerce.number().int().min(1).default(5),
  MAX_CVS_PER_USER: z.coerce.number().int().min(1).default(20),
  AI_PROVIDER: z.enum(['openai', 'anthropic']).default('openai'),
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
})

export function validateEnvironment(environment: Record<string, unknown>) {
  const result = environmentSchema.safeParse(environment)

  if (!result.success) {
    const invalidKeys = result.error.issues
      .map((issue) => issue.path.join('.'))
      .filter(Boolean)
    throw new Error(
      `Invalid environment configuration: ${invalidKeys.join(', ')}`,
    )
  }

  return result.data
}
