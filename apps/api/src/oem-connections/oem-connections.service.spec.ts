import { Test, TestingModule } from '@nestjs/testing';

import { OemConnectionsService } from './oem-connections.service';

describe('OemConnectionsService', () => {
  let service: OemConnectionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OemConnectionsService],
    }).compile();

    service = module.get<OemConnectionsService>(OemConnectionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
