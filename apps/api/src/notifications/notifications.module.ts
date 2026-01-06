import { PrismaService } from '@libs/prisma';

import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';

import { EmailNotificationService } from './channels/email-notification.service';
import { InAppNotificationService } from './channels/in-app-notification.service';
import { SmsNotificationService } from './channels/sms-notification.service';
import { NotificationsController } from './notifications.controller';
import { NotificationsProcessor } from './notifications.processor';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'notifications',
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: false,
      },
    }),
  ],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    NotificationsProcessor,
    PrismaService,
    EmailNotificationService,
    SmsNotificationService,
    InAppNotificationService,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
