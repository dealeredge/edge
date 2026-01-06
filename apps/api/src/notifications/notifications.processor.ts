import { PrismaService } from '@libs/prisma';
import { Job } from 'bull';

import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';

import { NotificationType } from '@prisma/client';

import { EmailNotificationService } from './channels/email-notification.service';
import { InAppNotificationService } from './channels/in-app-notification.service';
import { SmsNotificationService } from './channels/sms-notification.service';

interface NotificationJob {
  userId: string;
  title: string;
  description: string;
  type: NotificationType;
  claimId?: string;
  frequency: string;
  channels: {
    email: boolean;
    sms: boolean;
    inApp: boolean;
  };
}

@Processor('notifications')
export class NotificationsProcessor {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailNotificationService,
    private readonly smsService: SmsNotificationService,
    private readonly inAppService: InAppNotificationService,
  ) {}

  @Process('notification')
  public async handleNotification(job: Job<NotificationJob>): Promise<void> {
    const { userId, title, description, type, claimId, channels } = job.data;

    try {
      // Get user data
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { settings: true },
      });

      if (!user) {
        throw new Error(`User ${userId} not found`);
      }

      // Send notifications through enabled channels
      const notificationPromises: Promise<unknown>[] = [];

      if (channels.email && user.email) {
        notificationPromises.push(
          this.emailService.sendEmail(user.email, title, description),
        );
      }

      if (channels.sms && user.phoneNumber) {
        notificationPromises.push(
          this.smsService.sendSms(user.phoneNumber, description),
        );
      }

      if (channels.inApp) {
        notificationPromises.push(
          this.inAppService.sendInApp(userId, title, description),
        );
      }

      // Wait for all notifications to be sent
      await Promise.all(notificationPromises);

      // Create notification record
      await this.prisma.notification.create({
        data: {
          title,
          description,
          type,
          userId,
          claimId,
          isRead: false,
          createdBy: userId,
        },
      });

      this.logger.log(
        `Successfully processed notification for user ${userId}: ${title}`,
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';

      this.logger.error(
        `Error processing notification for user ${userId}: ${errorMessage}`,
      );

      throw error;
    }
  }
}
