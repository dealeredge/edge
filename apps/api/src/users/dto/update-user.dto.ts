import { IsEmail, IsOptional, IsString, IsBoolean, IsEnum } from 'class-validator';

import { PartialType } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';

import { Language, NotificationFrequency } from '@prisma/client';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiProperty({
    description: 'The email address of the user',
    example: 'user@example.com',
    required: false,
  })
  @IsEmail()
  @IsOptional()
  public email?: string;

  @ApiProperty({
    description: 'The first name of the user',
    example: 'John',
    required: false,
  })
  @IsString()
  @IsOptional()
  public firstName?: string;

  @ApiProperty({
    description: 'The last name of the user',
    example: 'Doe',
    required: false,
  })
  @IsString()
  @IsOptional()
  public lastName?: string;

  @ApiProperty({
    description: 'The phone number of the user',
    example: '+1-555-123-4567',
    required: false,
  })
  @IsString()
  @IsOptional()
  public phoneNumber?: string;

  @ApiProperty({
    description: 'The avatar URL of the user',
    example: 'https://example.com/avatars/user.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  public avatar?: string;

  @ApiProperty({
    description: 'The bio/tagline of the user',
    example: 'Turning data into decisions',
    required: false,
  })
  @IsString()
  @IsOptional()
  public bio?: string;

  // Notification Settings
  @ApiProperty({
    description: 'Enable or disable email notifications',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  public isEmailNotificationsEnabled?: boolean;

  @ApiProperty({
    description: 'Enable or disable SMS notifications',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  public isSmsNotificationsEnabled?: boolean;

  @ApiProperty({
    description: 'Enable or disable in-app notifications',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  public isInAppNotificationsEnabled?: boolean;

  @ApiProperty({
    description: 'Notification frequency',
    enum: NotificationFrequency,
    example: NotificationFrequency.INSTANT,
    required: false,
  })
  @IsEnum(NotificationFrequency)
  @IsOptional()
  public notificationFrequency?: NotificationFrequency;

  @ApiProperty({
    description: 'Preferred language for notifications',
    enum: Language,
    example: Language.ENGLISH,
    required: false,
  })
  @IsEnum(Language)
  @IsOptional()
  public language?: Language;
}
