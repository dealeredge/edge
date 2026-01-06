import { PaginationDto } from '@libs/common';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString, Matches } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { DealershipStatus } from '@prisma/client';

export class FindAllDealershipsDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter dealerships by name (case-insensitive partial match)',
    required: false,
    example: 'Acme Auto',
  })
  @IsString()
  @IsOptional()
  public name?: string;

  @ApiProperty({
    description:
      'Filter dealerships by address (case-insensitive partial match)',
    required: false,
    example: '123 Main St',
  })
  @IsString()
  @IsOptional()
  public address?: string;

  @ApiProperty({
    description: 'Filter dealerships by city (case-insensitive partial match)',
    required: false,
    example: 'New York',
  })
  @IsString()
  @IsOptional()
  public city?: string;

  @ApiProperty({
    description: 'Filter dealerships by state (case-insensitive partial match)',
    required: false,
    example: 'NY',
  })
  @IsString()
  @IsOptional()
  public state?: string;

  @ApiProperty({
    description: 'Filter dealerships by ZIP code (exact match)',
    required: false,
    example: '10001',
  })
  @IsString()
  @IsOptional()
  @Matches(/^\d{5}(-\d{4})?$/, {
    message: 'ZIP code must be in the format 12345 or 12345-6789',
  })
  public zipCode?: string;

  @ApiProperty({
    description: 'Filter dealerships by phone number (exact match)',
    required: false,
    example: '+1 (555) 123-4567',
  })
  @IsString()
  @IsOptional()
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'Phone number must be in E.164 format (e.g., +14155552671)',
  })
  public phoneNumber?: string;

  @ApiProperty({
    description: 'Filter dealerships by active status',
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
    description: 'Filter dealerships by status',
    required: false,
    enum: DealershipStatus,
    example: DealershipStatus.APPROVED,
  })
  @IsEnum(DealershipStatus)
  @IsOptional()
  public status?: DealershipStatus;
}
