import { Test, TestingModule } from '@nestjs/testing';
import { MotiveRetailService } from './motive-retail.service';

describe('MotiveRetailService', () => {
  let service: MotiveRetailService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MotiveRetailService],
    }).compile();

    service = module.get<MotiveRetailService>(MotiveRetailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
