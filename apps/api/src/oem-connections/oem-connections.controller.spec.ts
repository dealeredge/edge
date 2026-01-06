import { Test, TestingModule } from '@nestjs/testing';

import { OemConnectionsController } from './oem-connections.controller';
import { OemConnectionsService } from './oem-connections.service';

describe('OemConnectionsController', () => {
  let controller: OemConnectionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OemConnectionsController],
      providers: [OemConnectionsService],
    }).compile();

    controller = module.get<OemConnectionsController>(OemConnectionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
