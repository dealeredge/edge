import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { ClaimStatus } from '@prisma/client';

export class CreateClaimDto {
  @ApiProperty({
    description: 'The R0 number of the claim',
    example: 'R0-123456',
  })
  @IsString()
  @IsNotEmpty()
  public r0Number: string;

  @ApiProperty({
    description: 'The type of R0',
    example: 'Warranty',
  })
  @IsString()
  @IsNotEmpty()
  public r0Type: string;

  @ApiProperty({
    description: 'The VIN (Vehicle Identification Number)',
    example: '1HGCM82633A123456',
  })
  @IsString()
  @IsNotEmpty()
  public vin: string;

  @ApiProperty({
    description: 'The model of the vehicle',
    example: 'Civic 2023',
  })
  @IsString()
  @IsNotEmpty()
  public model: string;

  @ApiProperty({
    description: 'The amount of the claim',
    example: 1500.0,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  public amount: number;

  @ApiProperty({
    description: 'The status of the claim',
    enum: ClaimStatus,
    example: ClaimStatus.PENDING,
  })
  @IsEnum(ClaimStatus)
  @IsNotEmpty()
  public status: ClaimStatus;

  @ApiProperty({
    description: 'The date when the claim was submitted',
    example: '2024-03-20T10:00:00Z',
  })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  public submittedAt: Date;


  @ApiProperty({
    description: 'The ID of the dealership associated with the claim',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  public dealershipId: string;

  @ApiProperty({
    description: 'The ID of the OEM associated with the claim',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  public oemId: string;
}
