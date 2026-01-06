import { IsArray, IsEnum, IsOptional, IsString, IsUUID, Matches, ValidateNested } from 'class-validator';

import { PartialType } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

import { Prisma } from '@prisma/client';

import { CreateOemConnectionDto } from './create-oem-connection.dto';
import { MetadataItemDto } from './metadata-item.dto';

export class UpdateOemConnectionDto extends PartialType(
  CreateOemConnectionDto,
) {
  @ApiProperty({
    description: 'The ID of the OEM',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
    type: 'string',
    format: 'uuid',
  })
  @IsUUID()
  @IsOptional()
  public oemId?: string;

  @ApiProperty({
    description: 'The ID of the dealership',
    example: '123e4567-e89b-12d3-a456-426614174001',
    required: false,
    type: 'string',
    format: 'uuid',
  })
  @IsUUID()
  @IsOptional()
  public dealershipId?: string;

  @ApiProperty({
    description: 'The username for the OEM connection (no spaces allowed)',
    example: 'oem_username',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Matches(/^\S+$/, {
    message: 'username must not contain spaces',
  })
  public username?: string;

  @ApiProperty({
    description: 'The password for the OEM connection (no spaces allowed)',
    example: 'secure_password',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Matches(/^\S+$/, {
    message: 'password must not contain spaces',
  })
  public password?: string;

  @ApiProperty({
    description: 'Additional metadata for the OEM connection as key-value pairs',
    example: [
      { key: 'apiEndpoint', value: 'https://api.ford.com/warranty' },
      { key: 'authMethod', value: 'oauth2' },
      { key: 'notes', value: 'Requires VPN access' }
    ],
    type: [MetadataItemDto],
    required: false,
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => MetadataItemDto)
  public metadata?: MetadataItemDto[];
}
