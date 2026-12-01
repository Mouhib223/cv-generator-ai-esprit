import { Controller, Get } from '@nestjs/common'
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AppService } from './app.service.js'

@ApiTags('health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  @ApiOperation({ summary: 'Check API availability' })
  @ApiOkResponse({ description: 'The API is available.' })
  getHealth(): { status: string } {
    return this.appService.getHealth()
  }
}
