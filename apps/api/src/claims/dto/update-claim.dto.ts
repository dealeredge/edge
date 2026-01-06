import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { ClaimStatus } from '@prisma/client';

export class UpdateClaimDto {
  @ApiProperty({
    description: 'The R0 number of the claim',
    required: false,
    example: 'R0-123456',
  })
  @IsString()
  @IsOptional()
  public r0Number?: string;

  @ApiProperty({
    description: 'The type of R0',
    required: false,
    example: 'Warranty',
  })
  @IsString()
  @IsOptional()
  public r0Type?: string;

  @ApiProperty({
    description: 'The VIN (Vehicle Identification Number)',
    required: false,
    example: '1HGCM82633A123456',
  })
  @IsString()
  @IsOptional()
  public vin?: string;

  @ApiProperty({
    description: 'The model of the vehicle',
    required: false,
    example: 'Civic 2023',
  })
  @IsString()
  @IsOptional()
  public model?: string;

  @ApiProperty({
    description: 'The amount of the claim',
    required: false,
    minimum: 0,
    example: 1500.0,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  public amount?: number;

  @ApiProperty({
    description: 'The status of the claim',
    enum: ClaimStatus,
    required: false,
    example: ClaimStatus.PENDING,
  })
  @IsEnum(ClaimStatus)
  @IsOptional()
  public status?: ClaimStatus;

  @ApiProperty({
    description: 'The date when the claim was submitted',
    required: false,
    example: '2024-03-20T10:00:00Z',
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  public submittedAt?: Date;



  @ApiProperty({
    description: 'The ID of the user associated with the claim',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public userId?: string;

  @ApiProperty({
    description: 'The ID of the dealership associated with the claim',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public dealershipId?: string;

  @ApiProperty({
    description: 'The ID of the OEM associated with the claim',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public oemId?: string;

  @ApiProperty({
    description: 'The ID of the user who last updated the claim',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional()
  public updatedBy?: string;
}
