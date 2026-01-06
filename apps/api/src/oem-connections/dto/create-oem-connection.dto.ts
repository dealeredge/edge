import { IsArray, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, ValidateNested } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

import { MetadataItemDto } from './metadata-item.dto';

export class CreateOemConnectionDto {
  @ApiProperty({
    description: 'The username for the OEM connection',
    example: 'oem_username',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\S+$/, {
    message: 'username must not contain spaces',
  })
  public username: string;

  @ApiProperty({
    description: 'The password for the OEM connection',
    example: 'secure_password',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\S+$/, {
    message: 'password must not contain spaces',
  })
  public password: string;

  @ApiProperty({
    description: 'The ID of the OEM associated with this connection',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  public oemId: string;

  @ApiProperty({
    description: 'The ID of the dealership associated with this connection',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  public dealershipId: string;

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
