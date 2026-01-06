import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { UserStatus } from '@prisma/client';

export class CreateUserDto {
  @ApiProperty({
    description: 'The email address of the user',
    example: 'john.doe@example.com',
    required: false,
  })
  @IsEmail()
  @IsOptional()
  public email?: string;

  @ApiPropertyOptional({
    description: 'Bulk emails for user creation',
    example: ['john.doe@example.com', 'jane.doe@example.com'],
    type: [String],
    required: false,
  })
  @IsOptional()
  public emails?: string[];

  @ApiProperty({
    description: 'The password of the user',
    example: 'StrongP@ssw0rd123',
    required: false,
  })
  @IsString()
  @IsOptional()
  public password?: string;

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
    description: 'The phone number of the user (optional)',
    example: '+1234567890',
    required: false,
  })
  @IsString()
  @IsOptional()
  public phoneNumber?: string;

  @ApiProperty({
    description: 'The status of the user',
    enum: UserStatus,
    example: UserStatus.ACTIVE,
    required: false,
  })
  @IsEnum(UserStatus)
  @IsOptional()
  public status?: UserStatus;

  @ApiProperty({
    description: 'The ID of the role assigned to the user',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  public roleId?: string;

  @ApiProperty({
    description: 'The ID of the dealership (optional)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  public dealershipId?: string;
}
