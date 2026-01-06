import { Injectable } from '@nestjs/common';

interface HealthCheckResponse {
  status: string;
  timestamp: string;
  service: string;
}

@Injectable()
export class AppService {
  public getHealthCheck(): HealthCheckResponse {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'dealeredge-api',
    };
  }
}
