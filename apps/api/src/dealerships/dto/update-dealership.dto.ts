import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  ValidateNested,
} from 'class-validator';

import { PartialType } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';

import { CreateDealershipDto } from './create-dealership.dto';

export class UpdateAdminUserDto {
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
    description: 'The first name of the dealership admin user',
    example: 'John',
    required: false,
    minLength: 2,
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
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
  public lastName?: string;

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

export class UpdateDealershipDto extends PartialType(CreateDealershipDto) {
  @ApiProperty({
    description: 'Admin user information to update',
    required: false,
    type: UpdateAdminUserDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateAdminUserDto)
  public adminUser?: UpdateAdminUserDto;

  @ApiProperty({
    description: 'The name of the dealership',
    example: 'Acme Auto Dealership',
    required: false,
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  public name?: string;

  @ApiProperty({
    description: 'The complete address of the dealership',
    example: '123 Main St, City, State 12345',
    required: false,
    minLength: 5,
    maxLength: 200,
  })
  @IsString()
  @IsOptional()
  public location?: string;

  @ApiProperty({
    description: 'The phone number of the dealership in E.164 format',
    example: '+14155552671',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'Phone number must be in E.164 format (e.g., +14155552671)',
  })
  public phone?: string;

  @ApiProperty({
    description: 'The email address of the dealership',
    example: 'contact@acmeauto.com',
    required: false,
  })
  @IsString()
  @IsOptional()
  @IsEmail({}, { message: 'Invalid email format' })
  public email?: string;

  @ApiProperty({
    description: 'Array of OEM IDs to associate with this dealership',
    example: [
      '123e4567-e89b-12d3-a456-426614174000',
      '123e4567-e89b-12d3-a456-426614174001',
    ],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  public oemIds?: string[];
}
