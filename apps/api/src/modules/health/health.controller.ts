import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common'
import { SkipThrottle } from '@nestjs/throttler'
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger'
import { Public } from '../../common/decorators/public.decorator.js'
import { HealthService, type HealthResponse } from './health.service.js'

@ApiTags('health')
// Version-neutral so operational probes hit a stable path: /api/health
@SkipThrottle()
@Public()
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Check application and database health',
    description:
      'Returns 200 when the API and database are both available; 503 when the database is unreachable.',
  })
  @ApiOkResponse({
    description: 'API and database are healthy.',
    schema: {
      example: { status: 'ok', database: 'up', uptimeSeconds: 42 },
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'Database is unreachable.',
    schema: {
      example: { status: 'degraded', database: 'down', uptimeSeconds: 0 },
    },
  })
  async getHealth(): Promise<HealthResponse> {
    return this.healthService.getHealth()
  }
}
