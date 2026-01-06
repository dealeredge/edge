import { ApiProperty } from '@nestjs/swagger';

import { UserStatus, Language, NotificationFrequency } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({
    description: 'The unique identifier of the user',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public id: string;

  @ApiProperty({
    description: 'The first name of the user',
    example: 'John',
  })
  public firstName: string;

  @ApiProperty({
    description: 'The last name of the user',
    example: 'Doe',
  })
  public lastName: string;

  @ApiProperty({
    description: 'The email address of the user',
    example: 'john.doe@example.com',
  })
  public email: string;

  @ApiProperty({
    description: 'The phone number of the user',
    example: '+1-555-123-4567',
    required: false,
  })
  public phoneNumber?: string;

  @ApiProperty({
    description: 'The avatar URL of the user',
    example: 'https://example.com/avatars/user.jpg',
    required: false,
  })
  public avatar?: string;

  @ApiProperty({
    description: 'The bio/tagline of the user',
    example: 'Turning data into decisions',
    required: false,
  })
  public bio?: string;

  @ApiProperty({
    description: 'The status of the user',
    enum: UserStatus,
    example: UserStatus.ACTIVE,
  })
  public status: UserStatus;

  @ApiProperty({
    description: 'The ID of the role assigned to the user',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public roleId: string;

  @ApiProperty({
    description: 'The ID of the user who created this user',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  public createdBy: string;

  @ApiProperty({
    description: 'The date when the user was created',
    example: '2024-03-20T12:00:00Z',
  })
  public createdAt: Date;

  @ApiProperty({
    description: 'The date when the user was last updated',
    example: '2024-03-20T12:00:00Z',
  })
  public updatedAt: Date;

  @ApiProperty({
    description: 'User notification settings',
    required: false,
    example: {
      isEmailNotificationsEnabled: true,
      isSmsNotificationsEnabled: false,
      isInAppNotificationsEnabled: true,
      notificationFrequency: 'INSTANT',
      language: 'ENGLISH'
    }
  })
  public settings?: {
    isEmailNotificationsEnabled: boolean;
    isSmsNotificationsEnabled: boolean;
    isInAppNotificationsEnabled: boolean;
    notificationFrequency: NotificationFrequency;
    language: Language;
  };
}
