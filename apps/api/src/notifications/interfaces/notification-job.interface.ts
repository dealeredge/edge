import { NotificationType } from '@prisma/client';

export interface NotificationJob {
  userId: string;
  title: string;
  description: string;
  type: NotificationType;
  claimId?: string;
  channels: {
    email: boolean;
    sms: boolean;
    inApp: boolean;
  };
}
