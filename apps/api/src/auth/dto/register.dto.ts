import {
  ArrayUnique,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  ValidateIf,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { MonthlyProcessedWarrantyClaims } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({
    example: 'user@example.com',
    description:
      'The email address of the user. Must be a valid email format and must not be already registered.',
    required: true,
    type: String,
  })
  @IsEmail()
  public email: string;

  @ApiProperty({
    example: 'John',
    description: 'The first name of the user. Must be a non-empty string.',
    required: true,
    type: String,
  })
  @IsString()
  public firstName: string;

  @ApiProperty({
    example: 'Doe',
    description: 'The last name of the user. Must be a non-empty string.',
    required: true,
    type: String,
  })
  @IsString()
  public lastName: string;

  @ApiProperty({
    example: '+1234567890',
    description:
      'The phone number of the user in E.164 format (e.g., +14155552671).',
    required: true,
    type: String,
  })
  @IsString()
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'Phone number must be in E.164 format (e.g., +14155552671)',
  })
  public phone: string;

  @ApiProperty({
    example: 'DealerEdge Corp',
    description:
      'The name of the organization to create. Must be a non-empty string.',
    required: true,
    type: String,
  })
  @IsString()
  public organization: string;

  @ApiProperty({
    example: '123 Main St, City, State',
    description: 'The location of the dealership.',
    required: false,
    type: String,
  })
  @IsOptional()
  @IsString()
  public location?: string;

  @ApiProperty({
    example: ['uuid1', 'uuid2'],
    description:
      'Array of OEM IDs to associate with the dealership. Duplicate IDs are not allowed.',
    required: false,
    type: [String],
  })
  @ValidateIf((o) => o.oemIds !== undefined)
  @IsUUID('4', { each: true, message: 'Each OEM ID must be a valid UUID' })
  @ArrayUnique({ message: 'OEM IDs must be unique' })
  public oemIds?: string[];

  @ApiProperty({
    example: 'uuid',
    description: 'The ID of the supported DMS system for the dealership.',
    required: false,
    type: String,
  })
  @IsOptional()
  @IsUUID('4', { message: 'DMS ID must be a valid UUID' })
  public dmsId?: string;

  @ApiProperty({
    example: 'LESS_THAN_100',
    description: 'The monthly processed warranty claims volume range.',
    required: false,
    type: String,
    enum: MonthlyProcessedWarrantyClaims,
  })
  @IsOptional()
  @IsEnum(MonthlyProcessedWarrantyClaims, {
    message:
      'Monthly processed warranty claims must be one of: LESS_THAN_100, BETWEEN_100_AND_250, MORE_THAN_250',
  })
  public monthlyProcessedWarrantyClaims?: MonthlyProcessedWarrantyClaims;
}
