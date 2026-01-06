import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';
import { Queue } from 'bull';

import { InjectQueue } from '@nestjs/bull';
import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import {
  Language,
  Notification,
  NotificationFrequency,
  NotificationType,
  Prisma,
  UserSettings,
} from '@prisma/client';

import { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { FindAllNotificationsDto } from './dto/find-all-notifications.dto';
import { NotificationActionDto } from './dto/notification.dto';
import { UpdateNotificationSettingsDto } from './dto/update-notification-settings.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('notifications') private readonly notificationsQueue: Queue,
  ) {}

  private generateNotificationAction(
    notification: Notification,
  ): NotificationActionDto | undefined {
    switch (notification.type) {
      case NotificationType.NEW_COMMENT:

      case NotificationType.STATUS_UPDATE:
        if (notification.claimId) {
          return {
            type: 'navigate',
            route: `/claims/${notification.claimId}/show`,
            params: { claimId: notification.claimId },
          };
        }

        break;

      case NotificationType.MAINTENANCE:
        return {
          type: 'modal',
          params: { modalType: 'system-maintenance' },
        };

      case NotificationType.AUDIT_FLAG:
        if (notification.claimId) {
          return {
            type: 'navigate',
            route: `/claims/${notification.claimId}/show`,
            params: { claimId: notification.claimId },
          };
        }

        break;

      default:
        return undefined;
    }

    return undefined;
  }

  private enhanceNotificationWithAction(notification: any): any {
    return {
      ...notification,
      action: this.generateNotificationAction(notification),
    };
  }

  public async getUserNotifications(userId: string): Promise<Notification[]> {
    this.logger.debug(`Getting notifications for user: ${userId}`);

    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async markAsRead(
    id: string,
    user: CurrentUserData,
  ): Promise<Notification> {
    this.logger.debug(
      `Marking notification ${id} as read for user: ${user.id}`,
    );

    const notification = await this.prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      this.logger.debug(`Notification ${id} not found`);

      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    if (notification.userId !== user.id) {
      this.logger.debug(
        `User ${user.id} does not have access to notification ${id}`,
      );

      throw new ForbiddenException(
        'You do not have access to this notification',
      );
    }

    const updatedNotification = await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
      include: {
        user: true,
        claim: true,
      },
    });

    return this.enhanceNotificationWithAction(updatedNotification);
  }

  public async markAllAsRead(userId: string): Promise<number> {
    this.logger.debug(`Marking all notifications as read for user: ${userId}`);

    const result = await this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    this.logger.debug(
      `Marked ${result.count} notifications as read for user: ${userId}`,
    );

    return result.count;
  }

  public async updateUserSettings(
    updateSettingsDto: UpdateNotificationSettingsDto,
    user: CurrentUserData,
  ): Promise<UserSettings> {
    this.logger.debug(`Updating notification settings for user: ${user.id}`);

    const settings = await this.getUserSettings(user.id);

    if (!settings) {
      this.logger.debug(`Settings not found for user: ${user.id}`);

      throw new NotFoundException(`Settings for user ${user.id} not found`);
    }

    if (settings.userId !== user.id) {
      this.logger.debug(
        `User ${user.id} does not have access to these settings`,
      );

      throw new ForbiddenException('You do not have access to these settings');
    }

    const updateData: Prisma.UserSettingsUpdateInput = {
      ...(updateSettingsDto.isEmailNotificationsEnabled !== undefined && {
        isEmailNotificationsEnabled: updateSettingsDto.isEmailNotificationsEnabled,
      }),
      ...(updateSettingsDto.isSmsNotificationsEnabled !== undefined && {
        isSmsNotificationsEnabled: updateSettingsDto.isSmsNotificationsEnabled,
      }),
      ...(updateSettingsDto.isInAppNotificationsEnabled !== undefined && {
        isInAppNotificationsEnabled: updateSettingsDto.isInAppNotificationsEnabled,
      }),
      ...(updateSettingsDto.notificationFrequency !== undefined && {
        notificationFrequency: updateSettingsDto.notificationFrequency,
      }),
      ...(updateSettingsDto.language !== undefined && {
        language: updateSettingsDto.language,
      }),
    };

    return await this.prisma.userSettings.update({
      where: {
        userId: user.id,
      },
      data: updateData,
    });
  }

  public async getUserSettings(userId: string): Promise<UserSettings | null> {
    this.logger.debug(`Getting notification settings for user: ${userId}`);

    return await this.prisma.userSettings.findUnique({
      where: {
        userId,
      },
    });
  }

  public async getNotifications(
    userId: string,
    isRead?: boolean,
    type?: NotificationType,
  ): Promise<Notification[]> {
    this.logger.debug(
      `Getting notifications for user: ${userId}, isRead: ${isRead}, type: ${type}`,
    );

    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(isRead !== undefined && { isRead }),
      ...(type && { type }),
    };

    return this.prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  public async getUnreadCount(userId: string): Promise<number> {
    this.logger.debug(`Getting unread notification count for user: ${userId}`);

    return await this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  }

  public async createDefaultSettings(userId: string): Promise<UserSettings> {
    this.logger.debug(
      `Creating default notification settings for user: ${userId}`,
    );

    return this.prisma.userSettings.create({
      data: {
        userId,
        createdBy: userId,
        isEmailNotificationsEnabled: true,
        isSmsNotificationsEnabled: false,
        isInAppNotificationsEnabled: true,
        notificationFrequency: NotificationFrequency.INSTANT,
        language: Language.ENGLISH,
      },
    });
  }

  public async findAll(
    query: FindAllNotificationsDto,
    user: CurrentUserData,
  ): Promise<PaginatedResponseDto<Notification>> {
    this.logger.debug(`Finding all notifications for user: ${user.id}`);

    const {
      page = 0,
      limit = 10,
      sortBy,
      sortOrder,
      type,
      isRead = undefined,
    } = query;

    const where: any = {
      userId: user.id,
    };

    if (type) {
      where.type = type;
    }

    if (isRead !== undefined) {
      where.isRead = isRead;
    }

    const [total, notifications] = await Promise.all([
      this.prisma.notification.count({ where }),
      this.prisma.notification.findMany({
        where,
        skip: page * limit,
        take: limit,
        orderBy: sortBy
          ? {
              [sortBy]: sortOrder || 'asc',
            }
          : undefined,
        include: {
          user: true,
          claim: true,
        },
      }),
    ]);

    this.logger.debug(`Found ${total} notifications for user: ${user.id}`);

    // Enhance notifications with action data
    const enhancedData = notifications.map((notification) =>
      this.enhanceNotificationWithAction(notification),
    );

    return {
      data: enhancedData,
      total,
      page,
      limit,
    };
  }

  public async findOne(id: string): Promise<any> {
    this.logger.debug(`Finding notification with id: ${id}`);

    const notification = await this.prisma.notification.findUnique({
      where: { id },
      include: {
        user: true,
        claim: true,
      },
    });

    if (!notification) {
      this.logger.debug(`Notification ${id} not found`);

      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    return this.enhanceNotificationWithAction(notification);
  }

  public async remove(
    id: string,
    user: CurrentUserData,
  ): Promise<Notification> {
    this.logger.debug(`Removing notification ${id} for user: ${user.id}`);

    const notification = await this.prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      this.logger.debug(`Notification ${id} not found`);

      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    if (notification.userId !== user.id) {
      this.logger.debug(
        `User ${user.id} does not have access to notification ${id}`,
      );

      throw new ForbiddenException(
        'You do not have access to this notification',
      );
    }

    return await this.prisma.notification.delete({
      where: { id },
      include: {
        user: true,
        claim: true,
      },
    });
  }
}
