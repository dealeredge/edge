import { PrismaModule } from '@libs/prisma/prisma.module';

import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { MailModule } from '../mail/mail.module';
import { ClaimsModule } from '../claims/claims.module';
import { DealershipsController } from './dealerships.controller';
import { DealershipClaimAttachmentsController } from './dealership-claim-attachments.controller';
import { DealershipsService } from './dealerships.service';

@Module({
  imports: [PrismaModule, AuthModule, MailModule, ClaimsModule],
  controllers: [DealershipsController, DealershipClaimAttachmentsController],
  providers: [DealershipsService],
  exports: [DealershipsService],
})
export class DealershipsModule {}
