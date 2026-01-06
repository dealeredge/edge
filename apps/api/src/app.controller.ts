import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AppService } from './app.service';
import { Public } from './auth/decorators/public.decorator';

interface HealthCheckResponse {
  status: string;
  timestamp: string;
  service: string;
}

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Health check endpoint',
    description: 'Returns the health status of the API',
  })
  @ApiResponse({
    status: 200,
    description: 'The health check was successful',
    type: Object,
    schema: {
      properties: {
        status: { type: 'string', example: 'ok' },
        timestamp: { type: 'string', example: '2024-03-20T12:00:00Z' },
        service: { type: 'string', example: 'dealeredge-api' },
      },
    },
  })
  public healthCheck(): HealthCheckResponse {
    return this.appService.getHealthCheck();
  }
}
