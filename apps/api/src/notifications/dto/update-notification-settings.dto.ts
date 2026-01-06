import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { Language, NotificationFrequency } from '@prisma/client';

export class UpdateNotificationSettingsDto {
  @ApiProperty({
    description: 'Enable or disable email notifications',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  public isEmailNotificationsEnabled?: boolean;

  @ApiProperty({
    description: 'Enable or disable SMS notifications',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  public isSmsNotificationsEnabled?: boolean;

  @ApiProperty({
    description: 'Enable or disable in-app notifications',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  public isInAppNotificationsEnabled?: boolean;

  @ApiProperty({
    description: 'Notification frequency',
    enum: NotificationFrequency,
    example: NotificationFrequency.INSTANT,
  })
  @IsEnum(NotificationFrequency)
  @IsOptional()
  public notificationFrequency?: NotificationFrequency;

  @ApiProperty({
    description: 'Preferred language for notifications',
    enum: Language,
    example: Language.ENGLISH,
  })
  @IsEnum(Language)
  @IsOptional()
  public language?: Language;
}
