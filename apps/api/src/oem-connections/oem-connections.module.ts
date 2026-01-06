import { PrismaService } from '@libs/prisma/prisma.service';

import { Module } from '@nestjs/common';

import { OemConnectionsController } from './oem-connections.controller';
import { OemConnectionsService } from './oem-connections.service';

@Module({
  controllers: [OemConnectionsController],
  providers: [OemConnectionsService, PrismaService],
})
export class OemConnectionsModule {}
