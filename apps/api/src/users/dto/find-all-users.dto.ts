import { PaginationDto } from '@libs/common';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { UserStatus } from '@prisma/client';

export class FindAllUsersDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter users by first name',
    required: false,
    example: 'John',
  })
  @IsString()
  @IsOptional()
  public firstName?: string;

  @ApiProperty({
    description: 'Filter users by last name',
    required: false,
    example: 'Doe',
  })
  @IsString()
  @IsOptional()
  public lastName?: string;

  @ApiProperty({
    description: 'Filter users by email address (supports partial match)',
    required: false,
    example: 'john.doe@example.com',
  })
  @IsString()
  @IsOptional()
  public email?: string;

  @ApiProperty({
    description: 'Filter users by active status',
    required: false,
    example: true,
    type: Boolean,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === null || value === undefined || value === '') {
      return undefined;
    }

    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }

    return Boolean(value);
  })
  public isActive?: boolean;

  @ApiProperty({
    description: 'Filter users by role ID',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public roleId?: string;

  @ApiProperty({
    description: 'Filter users by dealership ID',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public dealershipId?: string;

  @ApiProperty({
    description: 'Filter users by status',
    required: false,
    enum: UserStatus,
    example: UserStatus.ACTIVE,
  })
  @IsEnum(UserStatus)
  @IsOptional()
  public status?: UserStatus;
}
