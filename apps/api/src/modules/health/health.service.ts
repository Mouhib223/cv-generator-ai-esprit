import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service.js'

export interface HealthResponse {
  status: 'ok' | 'degraded'
  database: 'up' | 'down'
  uptimeSeconds: number
}

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async getHealth(): Promise<HealthResponse> {
    let database: 'up' | 'down'
    try {
      await this.prisma.$queryRaw`SELECT 1`
      database = 'up'
    } catch {
      database = 'down'
    }

    const uptimeSeconds = Math.floor(process.uptime())

    return {
      status: database === 'up' ? 'ok' : 'degraded',
      database,
      uptimeSeconds,
    }
  }
}
