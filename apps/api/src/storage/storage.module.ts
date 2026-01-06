import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import storageConfig from './config/storage.config';
import { StorageController } from './storage.controller';
import { StorageService } from './storage.service';

@Module({
  imports: [ConfigModule.forFeature(storageConfig)],
  controllers: [StorageController],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}