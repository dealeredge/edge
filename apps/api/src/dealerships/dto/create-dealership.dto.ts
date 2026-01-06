import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import {
  DealershipStatus,
  MonthlyProcessedWarrantyClaims,
} from '@prisma/client';

export class CreateAdminUserDto {
  @ApiProperty({
    description: 'The first name of the dealership admin user',
    example: 'John',
    required: false,
    minLength: 2,
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(50)
  public firstName?: string;

  @ApiProperty({
    description: 'The last name of the dealership admin user',
    example: 'Doe',
    required: false,
    minLength: 2,
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(50)
  public lastName?: string;

  @ApiProperty({
    description: 'The email address of the dealership admin user',
    example: 'john.doe@dealership.com',
    required: false,
  })
  @IsString()
  @IsOptional()
  @IsEmail({}, { message: 'Invalid email format' })
  public email?: string;

  @ApiProperty({
    description:
      'The phone number of the dealership admin user in E.164 format',
    example: '+14155552671',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'Phone number must be in E.164 format (e.g., +14155552671)',
  })
  public phone?: string;
}

export class CreateDealershipDto {
  @ApiProperty({
    description: 'The name of the dealership',
    example: 'ABC Motors',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  public name: string;

  @ApiProperty({
    description: 'The complete address of the dealership',
    example: '123 Main St, City, State 12345',
    minLength: 5,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  public location: string;

  @ApiProperty({
    description: 'The status of the dealership',
    enum: DealershipStatus,
    default: DealershipStatus.PENDING_APPROVAL,
    example: DealershipStatus.PENDING_APPROVAL,
    required: false,
  })
  @IsOptional()
  @IsEnum(DealershipStatus)
  public status?: DealershipStatus = DealershipStatus.PENDING_APPROVAL;

  @ApiProperty({
    description: 'Array of OEM IDs associated with this dealership',
    example: [
      '123e4567-e89b-12d3-a456-426614174000',
      '123e4567-e89b-12d3-a456-426614174001',
    ],
    type: [String],
    format: 'uuid',
  })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsNotEmpty()
  public oemIds: string[];

  @ApiProperty({
    description: 'The monthly processed warranty claims volume range',
    enum: MonthlyProcessedWarrantyClaims,
    example: MonthlyProcessedWarrantyClaims.LESS_THAN_100,
    required: false,
  })
  @IsOptional()
  @IsEnum(MonthlyProcessedWarrantyClaims)
  public monthlyProcessedWarrantyClaims?: MonthlyProcessedWarrantyClaims;

  @ApiProperty({
    description: 'The ID of the DMS (Dealer Management System)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: String,
    format: 'uuid',
    required: false,
  })
  @IsOptional()
  @IsUUID('4')
  public dmsId?: string;

  @ApiProperty({
    description: 'Admin user information to create',
    required: false,
    type: CreateAdminUserDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateAdminUserDto)
  public adminUser?: CreateAdminUserDto;
}
