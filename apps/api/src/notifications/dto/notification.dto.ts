import { ApiProperty } from '@nestjs/swagger';

import { NotificationType } from '@prisma/client';

export class NotificationActionDto {
  @ApiProperty({
    description: 'Type of action to perform',
    enum: ['navigate', 'external', 'modal'],
    example: 'navigate',
  })
  public type: 'navigate' | 'external' | 'modal';

  @ApiProperty({
    description: 'Route to navigate to (for navigate type)',
    example: '/claims/123/show',
    required: false,
  })
  public route?: string;

  @ApiProperty({
    description: 'Parameters for the route or action',
    example: { claimId: '123' },
    required: false,
  })
  public params?: Record<string, any>;

  @ApiProperty({
    description: 'External URL to open (for external type)',
    example: 'https://example.com',
    required: false,
  })
  public url?: string;
}

export class NotificationDto {
  @ApiProperty({
    description: 'Unique identifier of the notification',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'Title of the notification',
    example: 'New Message Received',
  })
  public title: string;

  @ApiProperty({
    description: 'Detailed description of the notification',
    example: 'You have received a new message from John Doe',
  })
  public description: string;

  @ApiProperty({
    enum: NotificationType,
    description: 'Type of the notification',
    example: NotificationType.NEW_COMMENT,
  })
  public type: NotificationType;

  @ApiProperty({
    description: 'Whether the notification has been read',
    example: false,
  })
  public isRead: boolean;

  @ApiProperty({
    description: 'Timestamp when the notification was created',
    example: '2024-03-20T10:00:00Z',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the notification was last updated',
    example: '2024-03-20T10:00:00Z',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'ID of the user who created the notification',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public createdBy: string;

  @ApiProperty({
    description: 'ID of the user who owns the notification',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public userId: string;

  @ApiProperty({
    description: 'Optional ID of the associated claim',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  public claimId?: string;

  @ApiProperty({
    description: 'Optional action to perform when notification is clicked',
    type: NotificationActionDto,
    required: false,
  })
  public action?: NotificationActionDto;
}
