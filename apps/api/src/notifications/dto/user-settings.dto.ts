import { ApiProperty } from '@nestjs/swagger';

import { Language, NotificationFrequency } from '@prisma/client';

export class UserSettingsDto {
  @ApiProperty({
    description: 'Unique identifier of the user settings',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'Whether email notifications are enabled',
    example: true,
  })
  public isEmailNotificationsEnabled: boolean;

  @ApiProperty({
    description: 'Whether SMS notifications are enabled',
    example: true,
  })
  public isSmsNotificationsEnabled: boolean;

  @ApiProperty({
    description: 'Whether in-app notifications are enabled',
    example: true,
  })
  public isInAppNotificationsEnabled: boolean;

  @ApiProperty({
    enum: NotificationFrequency,
    description: 'Frequency of notifications',
    example: NotificationFrequency.INSTANT,
  })
  public notificationFrequency: NotificationFrequency;

  @ApiProperty({
    enum: Language,
    description: 'Preferred language for notifications',
    example: Language.ENGLISH,
  })
  public language: Language;

  @ApiProperty({
    description: 'Timestamp when the settings were created',
    example: '2024-03-20T10:00:00Z',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the settings were last updated',
    example: '2024-03-20T10:00:00Z',
  })
  public updatedAt: Date;
}
