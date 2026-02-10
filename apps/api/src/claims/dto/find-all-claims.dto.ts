import { PaginationDto } from '@libs/common';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { ClaimStatus } from '@prisma/client';

export class FindAllClaimsDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter claims by their status',
    enum: ClaimStatus,
    required: false,
    example: ClaimStatus.PENDING,
  })
  @IsEnum(ClaimStatus)
  @IsOptional()
  public status?: ClaimStatus;



  @ApiProperty({
    description: 'Filter claims by last update date',
    required: false,
    example: '2024-03-20T12:00:00Z',
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  public updatedAt?: Date;

  @ApiProperty({
    description: 'Filter claims by submission date',
    required: false,
    example: '2024-03-20T12:00:00Z',
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  public submittedAt?: Date;

  @ApiProperty({
    description: 'Filter claims by OEM ID',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public oemId?: string;

  @ApiProperty({
    description: 'Filter claims by dealership ID (admin only)',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public dealershipId?: string;

  @ApiProperty({
    description: 'Filter claims by vehicle model',
    required: false,
    example: 'Camry',
  })
  @IsString()
  @IsOptional()
  public model?: string;

  @ApiProperty({
    description: 'Filter claims by R0 type',
    required: false,
    example: 'Type A',
  })
  @IsString()
  @IsOptional()
  public r0Type?: string;

  @ApiProperty({
    description: 'Filter claims by RO number (partial match)',
    required: false,
    example: 'R0-123',
  })
  @IsString()
  @IsOptional()
  public r0Number?: string;

  @ApiProperty({
    description: 'Filter claims by amount',
    required: false,
    minimum: 0,
    example: 1500.75,
  })
  @IsOptional()
  @ValidateIf(
    (o: { amount?: number }) => o.amount !== undefined && o.amount !== null,
  )
  @Transform(({ value }) => {
    if (value === undefined || value === null) {
      return undefined;
    }

    if (typeof value === 'object' && value !== null && 'd' in value) {
      // Handle Prisma Decimal format
      const decimalValue = value as { d: string[] };

      return parseFloat(decimalValue.d.join(''));
    }

    const num = Number(value);

    return isNaN(num) ? undefined : num;
  })
  @IsNumber()
  @Min(0)
  public amount?: number;

  @ApiProperty({
    description: 'Include archived claims in results (admin only)',
    required: false,
    default: false,
  })
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  @IsOptional()
  public includeArchived?: boolean;
}
