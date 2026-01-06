import { Test } from '@nestjs/testing';

import { AppController } from './app.controller';
import { AppService } from './app.service';

interface HealthCheckResponse {
  status: string;
  timestamp: string;
  service: string;
}

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    const app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);

    appService = app.get<AppService>(AppService);
  });

  describe('healthCheck', () => {
    it('should return health check response', () => {
      const mockResponse = {
        status: 'ok',
        timestamp: '2024-01-01T00:00:00.000Z',
        service: 'dealeredge-api',
      } satisfies HealthCheckResponse;

      const getHealthCheckSpy = jest
        .spyOn(appService, 'getHealthCheck')
        .mockReturnValue(mockResponse);

      expect(appController.healthCheck()).toEqual(mockResponse);

      expect(getHealthCheckSpy).toHaveBeenCalled();
    });
  });
});
