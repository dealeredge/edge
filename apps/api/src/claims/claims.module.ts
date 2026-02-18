import { MotiveRetailModule } from '@libs/motive-retail';
import { PrismaModule } from '@libs/prisma';

import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';

import { StorageModule } from '../storage/storage.module';
import { ClaimsController } from './claims.controller';
import { ClaimsProcessor } from './claims.processor';
import { ClaimsService } from './claims.service';
import { CLAIMS_QUEUE } from './constants';

@Module({
  imports: [
    PrismaModule,
    StorageModule,
    MotiveRetailModule.forRootAsync(),
    BullModule.registerQueue({
      name: CLAIMS_QUEUE,
      settings: {
        lockDuration: 300000, // 5 minutes lock duration
        stalledInterval: 300000, // Check stalled jobs every 5 minutes
        maxStalledCount: 2, // Allow 2 stalls before failing
      },
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 100,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      },
    }),
  ],
  controllers: [ClaimsController],
  providers: [
    ClaimsService,
    ClaimsProcessor,
  ],
  exports: [ClaimsService],
})
export class ClaimsModule {}
