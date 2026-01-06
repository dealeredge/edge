import { PrismaService } from '@libs/prisma';

import { Module } from '@nestjs/common';

import { OemsController } from './oems.controller';
import { OemsService } from './oems.service';

@Module({
  controllers: [OemsController],
  providers: [OemsService, PrismaService],
  exports: [OemsService],
})
export class OemsModule {}
